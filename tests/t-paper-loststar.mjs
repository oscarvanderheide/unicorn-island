// The lost star (docs/plan/story.md, "The lost star"), a part at a time, each about a minute:
//   PART=light   up the lighthouse, the lamp finds the star        PART=chase   the seventh ring, the film, the rainbow
//   PART=cake    the star on the cake, the ribbon, the fall        PART=tower   the picture, the wait, the last star
//   PART=hints   the fortune-teller's two answers at every step
// Stills: tests/tmp/loststar-<part>
//   PART=cake SERVE=8766 node cdp.mjs tests/t-paper-loststar.mjs
export default async function (t) {
  const part = process.env.PART || 'light',
    fs = await import('node:fs'),
    dir = 'tests/tmp/loststar-' + part;
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  let n = 0;
  const shot = l => t.shot(`${dir}/${String(n++).padStart(2, '0')}-${l}.png`);
  const toy = name => t.ev(`__p.toy('${name}')`);
  // (waits on the game's own state, never on time: software rendering is slow)
  const until = async (fn, ms = 90000) => {
    for (let i = 0; i < ms / 100; i++) {
      const v = await fn();
      if (v) return v;
      await t.sleep(200);
    }
    return null;
  };
  const point = async name => {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
    await until(() => t.ev('!!window.__p'));
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), 'story point: ' + name);
    await t.sleep(3000);
    await until(() => t.ev('!!window.__p'));
    await t.sleep(1500);
  };
  const star = () => t.ev('__p.gear().star');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 562, height: 235, deviceScaleFactor: 1, mobile: true });

  if (part === 'light') {
    await point('The beach: the lighthouse blinks');
    ok((await star()) === 'sent' && (await toy('vuurtoren')).blinking, 'the lighthouse blinks');
    ok((await toy('zeester')).vis === 0 && (await toy('voyage')).ringsUp.every(u => !u), 'no star and no rings on the sea');
    // the boat found first: she thinks of the lighthouse, and stays on the jetty
    await t.ev(`__p.placeAt(...__p.toy('boot').stands[0])`);
    ok(await until(async () => (await toy('boot')).thinks === 'vuurtoren'), 'at the boat first: she thinks of the lighthouse');
    await shot('boat-first');
    await t.ev(`__p.tap('boot')`);
    await t.sleep(2500);
    ok(!(await toy('boot')).mode && !(await toy('voyage')).ringsUp.some(u => u), 'the boat stays, and no rings');
    await t.ev(`__p.placeAt(...__p.places('strand').light)`);
    await t.sleep(2500);
    await t.ev(`__p.tap('vuurtoren')`);
    ok(await until(async () => (await toy('vuurtoren')).mode === 'lamp'), 'up there, her hand on the lamp');
    {
      const v = (await toy('zeester')).vis;
      ok(v > 0.2 && v < 0.35, 'only a tip of the star above the waves ' + v);
    }
    // (down without finding it, by the lit doors, and up again)
    {
      const d = await t.ev(`__p.point(...__p.toy('vuurtoren').doorsAt)`);
      await t.click(d[0], d[1]);
      ok(await until(async () => !(await toy('vuurtoren')).mode), 'a tap on the lit doors: down');
      ok((await star()) === 'sent' && (await toy('vuurtoren')).blinking, 'and it blinks on');
      await t.sleep(1500);
      await t.ev(`__p.tap('vuurtoren')`);
      await until(async () => (await toy('vuurtoren')).mode === 'lamp');
    }
    await shot('lamp');
    await until(async () => {
      if ((await toy('vuurtoren')).mode !== 'lamp') return true;
      const p = await t.ev(`(z => __p.point(z.x, -0.6, z.z))(__p.toy('zeester'))`);
      await t.click(p[0], p[1]);
      return false;
    });
    ok((await star()) === 'seen', 'the beam finds the star');
    await shot('found');
    ok(await until(async () => (await toy('vuurtoren')).cloud === 7), 'her sister is up too, and they think of a boat');
    ok((await toy('vuurtoren')).sister, 'both sisters');
    await shot('boat-idea');
    await until(async () => (await toy('vuurtoren')).mode === 'lamp');
    await t.sleep(600);
    // anywhere on the sea
    await t.click(120, 150);
    ok((await toy('vuurtoren')).mode === 'leave', 'one tap on the sea: they go');
    ok(await until(async () => !(await toy('vuurtoren')).mode), 'and down again');
    ok(!(await toy('vuurtoren')).blinking, 'it blinks no more');
  }

  if (part === 'chase') {
    await point('The beach: the boat, the seven rings and the star');
    ok((await star()) === 'seen', 'the star lies on the waves');
    await t.ev(`__p.placeAt(...__p.toy('boot').stands[0])`);
    await t.sleep(1500);
    await t.ev(`__p.tap('boot')`);
    ok(await until(async () => (await toy('boot')).mode === 'sail'), 'she sails');
    ok(await until(async () => (await toy('voyage')).ringsUp.every(u => u === 1)), 'the rings come up once she is in the boat');
    await shot('rings');
    const rings = (await toy('voyage')).ringsAt;
    await t.ev(`__p.watch('excuse', 6)`);
    await t.ev(`__p.toyDo('voyage', 'pass', 6)`);
    await t.ev(`__p.toyDo('boot', 'goTo', ${rings[6].join(',')})`);
    ok(await until(async () => (await toy('boot')).film), 'after the seventh ring the film begins');
    for (const a of [1.8, 4.2, 9, 12.4, 13.6]) {
      await until(async () => (await toy('voyage')).chase.t >= a || (await star()) !== 'seen');
      await shot('film-' + a);
    }
    ok(await until(async () => (await toy('voyage')).blasts && (await star()) === 'cake'), 'the star is thrown to the island');
    ok(await until(async () => (await toy('koek')).starFalls), 'off the rainbow: it comes down behind the doors');
    for (const a of [2, 2.8, 4, 7.5]) {
      await until(async () => (await toy('koek')).fallT >= a);
      await shot('falls-' + a);
    }
    ok(await until(async () => !(await t.ev('__p.info().playing'))), 'and she can walk');
  }

  if (part === 'cake') {
    await point('Candy island: the town, the doors open');
    ok((await star()) === 'cake', 'the star is on the cake');
    await t.ev(`__p.placeAt(...__p.places('regenboog').bear)`);
    const s = () => toy('mamavlucht');
    ok(await until(async () => (await toy('vouwtaart')).found), 'close by the gummy bear: found');
    await t.ev(`__p.tap('gombeer')`);
    ok(await until(async () => (await toy('vouwtaart')).state === 'lift'), 'he lifts them on');
    ok(await until(async () => (await s()).film), 'on its top the film begins');
    for (const a of [2.8, 7.5, 12, 15.5, 21, 24, 29, 34]) {
      await until(async () => (await s()).t >= a || !(await s()).film);
      await shot('film-' + a);
      if (a === 24) ok((await star()) === 'worn', 'her baby wears it');
    }
    ok(await until(async () => !(await s()).film && (await s()).fell), 'her baby has leapt and fallen');
    ok((await star()) === 'worn', 'and still wears it');
    ok(await until(async () => (await toy('vouwtaart')).state === 'flat' && !(await t.ev('__p.info().playing'))), 'the cake is flat again, and she can walk');
    await shot('down');
  }

  if (part === 'tower') {
    await point('The tower top: the stars, and mama comes');
    await t.sleep(3000);
    await t.ev(`__p.tap('ster0')`);
    ok((await toy('toren')).gave < 0, 'the empty spot does nothing before the picture is drawn');
    for (let i = 1; i <= 22; i++) {
      await t.ev(`__p.tap('ster${i}')`);
      await t.sleep(120);
    }
    ok((await toy('toren')).waiting, 'all but one: the picture waits for the last');
    ok(await until(async () => (await toy('toren')).cloud), 'her baby thinks of the star in its place');
    await t.sleep(900);
    await shot('cloud');
    await t.ev(`__p.tap('ster0')`);
    for (const a of [2.2, 4, 6]) {
      await until(async () => (await toy('toren')).gave >= a || (await toy('toren')).done);
      await shot('gives-' + a);
    }
    ok(await until(async () => (await toy('toren')).done), 'the star is home');
    ok((await star()) === 'home', 'and off the ribbon');
    ok(await until(async () => (await toy('toren')).mama > 4.5), 'her mama comes');
    await shot('mama');
  }

  if (part === 'hints') {
    await point('The beach: the lighthouse blinks');
    await t.ev(`__p.placeAt(...__p.places('kat').table)`);
    await t.sleep(1500);
    for (const [g, ...want] of [
      [{ star: 'sent' }, 'vuurtoren', 'lamp'],
      [{ star: 'seen' }, 'boot', 'golfster'],
      [{ boatTry: true }, 'ko', 'schat'],
      [{ snorkel: true }, 'bellen', 'roeispanen'],
      [{ oars: true }, 'boot', 'golfster'],
      [{ island: true, star: 'worn', feathers: ['papegaai'] }, 'heks', 'vleugeltjes'],
      [{ wingTry: true }, 'meeuw', 'emmers'],
      [{ wings: true }, 'kasteel', 'mamaster']
    ]) {
      await t.ev(`__p.gear(${JSON.stringify(g)})`);
      for (const w of want) {
        const { asked } = await toy('waarzegster');
        await t.ev(`__p.tap('glazenbol')`);
        const s = await until(async () => {
          const q = await toy('waarzegster');
          return q.asked > asked && q.mode === 'purr' && q;
        });
        ok(s && s.last === w, `${JSON.stringify(g)}: ${s && s.last}`);
        await until(async () => !(await toy('waarzegster')).mode);
      }
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
