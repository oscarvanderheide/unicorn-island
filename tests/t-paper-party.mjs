// The candy island's party (docs/islands/regenboog-party-plan.md, "The story, beat by beat"): the bear who hides the star and his
// clue, the wrapping, the hats, the red button with a real finger, the cake, the train, the present, her mama and the witch.
// foldcake.js, party.js, partytrain.js, mamafly.js.
// Stills: tests/tmp/party      node cdp.mjs tests/t-paper-party.mjs     PART=wait: nobody presses the button, he does;
// PART=bear: only the bear and his clue; PART=hats: up to the button; PART=present: from the bear's present on
export default async function (t) {
  const fs = await import('node:fs'),
    dir = 'tests/tmp/party',
    part = process.env.PART || '',
    lazy = part === 'wait';
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    film = () => t.ev(`__p.toy('mamavlucht')`),
    cake = () => t.ev(`__p.toy('vouwtaart')`),
    shot = l => t.shot(`${dir}/${l}.png`);
  const until = async (get, fn, secs = 20) => {
    const end = Date.now() + secs * 1000;
    while (Date.now() < end) {
      const v = await get();
      if (v && fn(v)) return v;
      await t.sleep(60);
    }
    return null;
  };
  const go = async name => {
    ok(await t.ev(`__p.storyPoint('Candy island: ${name}')`), name);
    await t.sleep(3000);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
    await t.sleep(2500);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  if (!part || part === 'bear') {
    await go('the town, the doors open');
    await shot('00-square');
    await t.ev(`__p.placeAt(...__p.places('regenboog').bear)`);
    ok(await until(cake, q => q.found, 6), 'the bear is found');
    ok(await until(cake, q => q.thinks === 0, 6), 'he thinks of a sweet');
    await t.sleep(500);
    await shot('01-clue-sweet');
    ok(await until(cake, q => q.thinks === 1, 6), 'and of a balloon');
    await t.sleep(500);
    await shot('02-clue-balloon');
    if (part === 'bear') return;
  }
  await go('all three things on the party table');
  ok(await until(cake, q => q.wrapped, 12), 'wrapped');
  if (part !== 'present') {
    await t.sleep(1500);
    await shot('04-evening');
    await t.ev(`__p.tap('gombeer')`);
    ok(await until(cake, q => q.ph === 'hats', 12), 'the party begins');
    await t.sleep(900);
    await shot('05-hats');
    ok(await until(cake, q => q.button, 15), 'he holds out the button');
    await t.sleep(500);
    await shot('06-button');
    if (part === 'hats') return;
    if (!lazy) {
      const b = (await cake()).button,
        p = await t.ev(`__p.point(${b.join()})`);
      await t.click(p[0], p[1]);
    }
    ok(await until(cake, q => q.ph === 'dark', lazy ? 12 : 1.5), lazy ? 'he pressed it himself' : 'she pressed it');
    await t.sleep(250);
    await shot('07-dark');
    await until(cake, q => q.ph === 'up', 5);
    await t.sleep(150);
    await shot('08-up');
    await t.sleep(300);
    await shot('09-up');
    ok(await until(film, q => q.tf > 0.5, 6), 'on the cake');
    await shot('10-surprise');
    await until(film, q => q.tf > 4.5, 6);
    await shot('11-guests');
    await until(film, q => q.tf > 9, 6);
    await shot('12-hats-close');
    ok(await until(film, q => q.train.ph === 'go' && q.train.head > 20, 20), 'the train, all aboard');
    await shot('13-train');
  } else await t.ev(`__p.toyDo('mamavlucht', 'presentNow')`);
  ok(await until(film, q => q.t >= 1, 40), 'on the square again');
  for (const [at, name] of [
    [3.2, 'gives'],
    [6.8, 'scratches'],
    [8.8, 'the-star'],
    [11.4, 'worn'],
    [18.2, 'mama'],
    [20.8, 'thinks'],
    [26.4, 'flaps'],
    [30.4, 'sad']
  ]) {
    ok(await until(film, q => q.t >= at || q.film2, 12), name);
    await shot('2-' + String(at).padStart(4, '0') + '-' + name);
  }
  ok((await film()).has === 'worn', 'the star is on her ribbon');
  ok(await until(film, q => q.t2 > 16, 20), 'the second film: the witch');
  await shot('3-witch');
  ok(await until(film, q => q.seen, 12), 'both films seen');
  await t.sleep(1500);
  await shot('4-morning');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 6)));
}
