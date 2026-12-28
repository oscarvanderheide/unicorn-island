// The ride round the fair (docs/islands/regenboog-fair-plan.md, "The ride") as strips of pictures, in tmp-shots/ride-*.
//   ONLY=ends (the default)     the first ride, whole: the star at its neck, all three on the jetty, the boat moored, the story a step on
//   ONLY=cart                    the ordinary cart: once round, and home under the parasol
//   (what the ride looks like: tests/tools/ride-views.mjs)
//   ONLY=tell                                          what tells the story: the star seen from the garden, the boat out of its paper. SPEED=1
//   ONLY=parcel                                        the last parcel falls open
//   ONLY=tap                                           what a tap on and round the boat goes to, and from behind it the ride begins
//   ONLY=far                                           one tap on the parcel from across the garden: she walks there and opens it
import { film } from './film.mjs';
export default async function (t) {
  const only = process.env.ONLY || 'ends',
    n = +(process.env.N ?? 0),
    STORY = {
      far: 'The fair: together again',
      parcel: 'The fair: together again',
      tell: 'The fair: together again',
      cart: 'The fair: the star is hers, the sea is open'
    }[only] || 'The fair: the boat on its rails',
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    toy = () => js(`__p.toy('achtbaan')`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    },
    until = async (f, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await f()) return true;
        await t.sleep(200);
      }
      return false;
    },
    ok = (yes, what) => console.log(yes ? 'ok  ' : 'FAIL', what),
    info = `(o => o.ph + ' t' + o.t + ' v' + o.v + ' y' + o.y)(__p.toy('achtbaan'))`,
    strip = (n, every, cols = 5) => film(t, { every, n, cols, crop: [75, 0, 600, 313], scale: 0.62, info });
  await t.send('Emulation.setDeviceMetricsOverride', { width: process.env.UP ? 390 : 750, height: process.env.UP ? 700 : 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story(${JSON.stringify(STORY)})`);
  await t.sleep(2500);
  await ready();
  // (the origin of the island, from where the story book puts her at this step)
  const [px, pz] = { tell: [-4.4, 21], parcel: [-4.4, 21], far: [-4.4, 21], cart: [-53.8, 20] }[only] || [-45.46, 17.04],
    g = (await js('__p.info()')).girl,
    O = [g[0] - px, g[1] - pz];
  if (only === 'parcel' || only === 'cart') {
    await t.ev(`__p.placeAt(${O[0] - 45.46}, ${O[1] + 17.04})`);
    await t.sleep(4000);
    // (they look up at the star first, as this is the first she sees of the garden)
    await until(async () => !(await js('__p.info()')).playing, 14);
    await t.sleep(1500);
  }
  const at = await js(`__p.screenOf(${O[0] - 47.2}, 1.3, ${O[1] + 13.6})`);
  await t.shot(`tmp-shots/ride-${only}-0.png`);
  console.log('tap on', await t.ev(`JSON.stringify(__p.tapPoint(${at[0]}, ${at[1]}))`));
  if (only === 'far') {
    await t.ev(`__p.tap('grootpak')`);
    // (they stop and look up at the star on the way)
    console.log((await until(async () => (await js(`__p.toy('kermis')`)).step === 'boat', 40)) ? 'ok   one tap from the square, and the parcel is open' : 'FAIL it stays shut, she stands at ' + JSON.stringify((await js('__p.info()')).girl));
    await t.shot('tmp-shots/ride-far.png');
    for (const l of t.logs) if (/EXC|error/i.test(l)) console.log('LOG', l.slice(0, 400));
    return;
  }
  if (only === 'tap') {
    // (from the place nearest to behind the boat that she can stand on)
    const [bx, bz] = (process.env.FROM || '-49.4,11.2').split(',').map(Number);
    await t.ev(`__p.placeAt(${O[0] + bx}, ${O[1] + bz})`);
    await t.sleep(2500);
    console.log('she is at', JSON.stringify((await js('__p.info()')).girl.map((v, i) => +(v - (O[i] ?? 0)).toFixed(1))));
    await t.shot('tmp-shots/ride-tap-behind.png');
    for (const [x, y, z] of [[-48, 1.2, 14], [-47.6, 1.3, 13.8], [-47.2, 1.1, 13.6], [-46.8, 1.2, 13.4], [-46.4, 1.2, 13.1], [-47.2, 1.9, 13.6], [-47.6, 2.6, 12.6]]) {
      const q = await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
      console.log(x, y, z, await t.ev(`JSON.stringify(__p.tapPoint(${q[0]}, ${q[1]}))`));
    }
    const q = await js(`__p.screenOf(${O[0] - 46.6}, 0.9, ${O[1] + 14})`);
    await t.click(q[0], q[1]);
    console.log((await until(async () => (await toy()).ph, 12)) ? 'ok   the ride begins from behind the boat' : 'FAIL it does not begin');
    await t.shot('tmp-shots/ride-tap-in.png');
    for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 400));
    return;
  }
  if (only === 'ends' || only === 'cart') {
    // (the whole of it: who sits in it all the way, and how it is when it is over)
    const was = await js('__p.info()');
    await t.click(at[0], at[1]);
    if (!(await until(async () => (await toy()).ph === 'rails', 15))) return console.log('FAIL the ride does not begin', JSON.stringify(was).slice(0, 400));
    const seen = new Set();
    let o,
      high = 0,
      fast = 0;
    const t0 = Date.now();
    while ((o = await toy()).ph && Date.now() - t0 < 180000) {
      seen.add(o.ph);
      high = Math.max(high, o.y);
      fast = Math.max(fast, o.v);
      await t.sleep(100);
    }
    console.log('     it went', [...seen].join(', '), '- up to', high, '- at most', fast, 'steps a second');
    ok(!o.ph && seen.has(only === 'cart' ? 'drift' : 'sea'), 'all the way');
    // (the first time they stay in the boat, at the jetty: hers to step out of or to row away)
    if (only === 'ends') await until(async () => (await js(`__p.toy('boot')`))?.mode, 25);
    else await until(async () => !(await js('__p.info()')).playing, 25);
    const now = await js('__p.info()'),
      k = await js(`__p.toy('kermis')`);
    ok(k.step === 'done', 'the story: ' + k.step);
    if (only === 'ends') {
      const boat = await js(`__p.toy('boot')`);
      ok(boat?.mode, 'they sit in the boat at the jetty: ' + JSON.stringify(boat).slice(0, 200));
    } else ok(!now.playing, 'she can walk again');
    if (only === 'ends') console.log('     the star:', JSON.stringify(await js(`__p.gear?.star ?? __p.info().star ?? null`)));
    console.log('     girl at', now.girl.map((v, i) => +(v - (O[i] ?? 0)).toFixed(1)).join(', '));
    await t.shot(`tmp-shots/ride-${only}-1.png`);
    for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 400));
    return;
  }
  if (only === 'tell') {
    // (what tells the story: the star seen from the garden, and the boat out of its paper. SPEED=1)
    await t.ev(`__p.placeAt(${O[0] - 15.2}, ${O[1] + 16.9})`);
    await t.sleep(3000);
    const a = await js(`__p.screenOf(${O[0] - 20.4}, 0.1, ${O[1] + 16.8})`),
      one = await strip(26, 0.5, 6);
    await t.click(a[0], a[1]);
    await one.save('tmp-shots/tell-star.jpg');
    await t.ev(`__p.placeAt(${O[0] - 43}, ${O[1] + 15.4})`);
    await t.sleep(3500);
    const b = await js(`__p.screenOf(${O[0] - 47.2}, 1.3, ${O[1] + 13.6})`);
    await t.click(b[0], b[1]);
    console.log((await until(async () => (await js(`__p.toy('kermis')`)).step === 'boat', 12)) ? 'ok   the boat is out' : 'FAIL not opened');
    const two = await strip(30, 0.5, 6);
    await two.save('tmp-shots/tell-boat.jpg');
    for (const l of t.logs) if (/EXC|error/i.test(l)) console.log('LOG', l.slice(0, 600));
    return;
  }
  const reel = await strip(n || 20, 0.3);
  await t.click(at[0], at[1]);
  if (only === 'parcel') {
    // (a tap on the boat while they hop for joy: remembered)
    await until(async () => (await js(`__p.toy('kermis')`)).step === 'boat', 12);
    await t.sleep(500);
    await t.shot('tmp-shots/ride-parcel-joy.png');
    await t.click(300, 160);
    await reel.save('tmp-shots/ride-parcel.jpg');
    console.log((await js(`__p.toy('kermis')`)).step === 'boat' ? 'ok   the boat is out' : 'FAIL not opened');
    console.log((await until(async () => (await toy()).ph, 6)) ? 'ok   the tap was remembered' : 'FAIL the tap is lost');
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 400));
}
