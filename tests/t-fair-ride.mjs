// The ride round the fair (docs/islands/regenboog-fair-plan.md, "The ride") as strips of pictures, in tmp-shots/ride-*.
//   ONLY=round node cdp.mjs tests/t-fair-ride.mjs      from the station to the dip
//   ONLY=hill                                          from just before the last hill to the jetty. TAPS=0 nobody taps, TAPS=4 four a second
//   ONLY=show                                          the fireworks: a sharp picture of each main moment. UP=1 the phone upright, HILLS=1 only the hills
//   ONLY=ends                                          the long low stretch, how long the last hill takes, and the drop into the sea
//   ONLY=star                                          the pace from the star into the water, watched with SPEED=1
//   ONLY=tell                                          what tells the story: the star seen from the garden, the boat out of its paper. SPEED=1
//   ONLY=parcel                                        the last parcel falls open
//   ONLY=tap                                           what a tap on and round the boat goes to, and from behind it the ride begins
//   ONLY=wind                                          a tap on the parcel from across the garden: she winds up the ribbon to it; the next opens it
//   ONLY=cart                                          the ordinary cart, once round and home
import { film } from './film.mjs';
export default async function (t) {
  const only = process.env.ONLY || 'hill',
    taps = +(process.env.TAPS ?? 1),
    n = +(process.env.N ?? 0),
    STORY = {
      wind: 'The fair: together again, along the ribbon',
      parcel: 'The fair: together again, along the ribbon',
      tell: 'The fair: together again, along the ribbon',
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
    info = `(o => o.ph + ' t' + o.t + ' v' + o.v + ' y' + o.y + ' g' + o.goal)(__p.toy('achtbaan'))`,
    strip = (n, every, cols = 5) => film(t, { every, n, cols, crop: [75, 0, 600, 313], scale: 0.62, info });
  await t.send('Emulation.setDeviceMetricsOverride', { width: process.env.UP ? 390 : 750, height: process.env.UP ? 700 : 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story(${JSON.stringify(STORY)})`);
  await t.sleep(2500);
  await ready();
  // (the origin of the island, from where the story book puts her at this step)
  const [px, pz] = { tell: [-4.4, 21], parcel: [-4.4, 21], wind: [-4.4, 21], cart: [-53.8, 20] }[only] || [-44.4, 15.2],
    g = (await js('__p.info()')).girl,
    O = [g[0] - px, g[1] - pz];
  if (only === 'parcel' || only === 'cart') {
    await t.ev(`__p.placeAt(${O[0] - 44.4}, ${O[1] + 15.2})`);
    await t.sleep(4000);
    // (they look up at the star first, as this is the first she sees of the garden)
    await until(async () => !(await js('__p.info()')).playing, 14);
    await t.sleep(1500);
  }
  const at = await js(`__p.screenOf(${O[0] - 46}, 1.0, ${O[1] + 14})`);
  await t.shot(`tmp-shots/ride-${only}-0.png`);
  console.log('tap on', await t.ev(`JSON.stringify(__p.tapPoint(${at[0]}, ${at[1]}))`));
  if (only === 'wind') {
    const step = async () => (await js(`__p.toy('kermis')`)).step,
      wound = async () => (await js(`__p.toy('lintje')`)).ribbon;
    await t.ev(`__p.tap('grootpak')`);
    console.log((await until(async () => (await wound()) > 0.95, 25)) ? 'ok   the ribbon is wound up' : 'FAIL left lying at ' + (await wound()));
    await t.sleep(1500);
    await t.shot('tmp-shots/ride-wind.png');
    console.log((await step()) === 'ribbon' ? 'ok   the parcel is still shut' : 'FAIL it opened by itself');
    await t.ev(`__p.tap('grootpak')`);
    console.log((await until(async () => (await step()) === 'boat', 8)) ? 'ok   the next tap opens it' : 'FAIL it stays shut');
    for (const l of t.logs) if (/EXC|error/i.test(l)) console.log('LOG', l.slice(0, 400));
    return;
  }
  if (only === 'tap') {
    // (from the place nearest to behind the boat that she can stand on)
    const [bx, bz] = (process.env.FROM || '-46,11.4').split(',').map(Number);
    await t.ev(`__p.placeAt(${O[0] + bx}, ${O[1] + bz})`);
    await t.sleep(2500);
    console.log('she is at', JSON.stringify((await js('__p.info()')).girl.map((v, i) => +(v - (O[i] ?? 0)).toFixed(1))));
    await t.shot('tmp-shots/ride-tap-behind.png');
    for (const [x, y, z] of [[-47, 0.6, 14], [-46.5, 1, 14], [-46, 0.4, 14], [-45.5, 1, 14], [-45, 0.6, 14], [-46, 1.7, 14], [-46, 0.6, 12]]) {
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
  if (only === 'ends') {
    // (what comes after the third hill, how long the last hill takes with TAPS a second, and the drop into the sea)
    await t.click(at[0], at[1]);
    const tops = await js(`__p.toy('achtbaan').tops`);
    await until(async () => (o => o.ph === 'round' && o.s > tops.at(-1) + 3)(await toy()), 60);
    const low = await strip(n || 20, 0.3);
    let last = null;
    await until(async () => (await toy()).ph === 'swing', 30);
    await low.save('tmp-shots/ride-low.jpg');
    for (let k = 0; k < 400; k++) {
      const o = await toy();
      if (o.ph === 'swing') last = o;
      else if (last) break;
      if (o.ph === 'swing' && taps) await t.click(375, 170);
      await t.sleep(1000 / (taps || 4));
    }
    console.log('     the last hill took', last?.t, 'seconds,', taps, 'taps a second');
    await until(async () => (o => o.ph === 'drop' && o.t > 0.6)(await toy()), 40);
    const sea = await strip(20, 0.35);
    await sea.save('tmp-shots/ride-sea.jpg');
    return;
  }
  if (only === 'tell') {
    // (what tells the story: the star seen from the garden, and the boat out of its paper. SPEED=1)
    await t.ev(`__p.placeAt(${O[0] - 15.2}, ${O[1] + 16.9})`);
    await t.sleep(3000);
    const a = await js(`__p.screenOf(${O[0] - 17.6}, 0.1, ${O[1] + 16.8})`),
      one = await strip(26, 0.5, 6);
    await t.click(a[0], a[1]);
    await one.save('tmp-shots/tell-star.jpg');
    await t.ev(`__p.placeAt(${O[0] - 43}, ${O[1] + 15.4})`);
    await t.sleep(3500);
    const b = await js(`__p.screenOf(${O[0] - 46}, 1.0, ${O[1] + 14})`);
    await t.click(b[0], b[1]);
    console.log((await until(async () => (await js(`__p.toy('kermis')`)).step === 'boat', 12)) ? 'ok   the boat is out' : 'FAIL not opened');
    const two = await strip(30, 0.5, 6);
    await two.save('tmp-shots/tell-boat.jpg');
    for (const l of t.logs) if (/EXC|error/i.test(l)) console.log('LOG', l.slice(0, 600));
    return;
  }
  if (only === 'star') {
    // (the pace from the star into the water: SPEED=1. TAPS=2: she goes on tapping)
    await t.click(at[0], at[1]);
    await until(async () => (await toy()).ph === 'round', 12);
    await t.ev(`__p.toyDo('achtbaan', 'skip')`);
    await until(async () => (await toy()).ph === 'swing', 40);
    let top = null;
    for (let k = 0; k < 300 && !top; k++) {
      await t.click(375, 170);
      await t.sleep(300);
      if ((await toy()).ph === 'top') top = await strip(n || 48, 0.5, 8);
    }
    for (let k = 0; taps && k < 16; k++) (await t.click(375, 170), await t.sleep(500));
    await top.save('tmp-shots/ride-star.jpg');
    console.log((await js(`__p.toy('kermis')`)).step === 'done' ? 'ok   at the jetty' : 'FAIL not at the jetty', JSON.stringify(await toy()));
    return;
  }
  if (only === 'show') {
    // (the fireworks: a sharp picture of each main moment, the world nearly standing still meanwhile)
    const at2 = async (name, f, secs = 60) => {
      for (let i = 0; i < secs * 14; i++) {
        const o = await toy();
        if (f(o)) {
          await t.ev('__p.speed(0.1)');
          await t.shot(`tmp-shots/show-${process.env.UP ? 'up-' : ''}${name}.png`);
          console.log(name, JSON.stringify(o));
          return void (await t.ev('__p.speed(3)'));
        }
        if (o.ph === 'swing' && i % 5 === 0) await t.click(200, 170);
        await t.sleep(70);
      }
      console.log('FAIL no', name, JSON.stringify(await toy()));
    };
    await t.click(at[0], at[1]);
    // (three of each hill: just open, over the top, and past it. HILLS=1: only these)
    for (const [k, q] of (await js(`__p.toy('achtbaan').tops`)).entries())
      for (const [j, on] of [-0.5, 1.8, 4].entries()) await at2('hill' + (k + 1) + 'abc'[j], o => o.ph === 'round' && o.s > q + on);
    if (process.env.HILLS) return;
    await at2('push', o => o.ph === 'swing' && o.goal > 0.85);
    await at2('star', o => o.ph === 'top' && o.t > 2.5);
    await at2('mama', o => o.ph === 'take' && o.t > 7.8);
    await at2('drop', o => o.ph === 'drop' && o.v > 8);
    await at2('splash', o => o.ph === 'drop' && o.y < 0 && o.t > 3.6);
    await at2('water', o => o.ph === 'drop' && o.y < 0 && o.t > 5.2, 12);
    for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 900));
    return;
  }
  const reel = only === 'hill' ? null : await strip(n || 20, { parcel: 0.3, cart: 1.9 }[only] || 1.3);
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
  } else if (!(await until(async () => (await toy()).ph === 'round', 12)))
    console.log('FAIL the ride does not begin', JSON.stringify(await js('__p.info()')).slice(0, 400));
  else if (only === 'hill') {
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.toyDo('achtbaan', 'skip')`);
    console.log((await until(async () => (await toy()).ph === 'swing', 40)) ? 'ok   the dip' : 'FAIL no dip');
    const rest = await strip(n || 45, taps ? 0.75 : 1);
    let k = 0;
    while ((await toy()).ph === 'swing' && k < 200) {
      // (on the girl herself, as a child does)
      const { girl } = await js('__p.info()'),
        her = await js(`__p.screenOf(${girl[0]}, ${girl[2] + 0.5}, ${girl[1]})`);
      if (taps) await t.click(her?.[0] ?? 375, her?.[1] ?? 170);
      k++;
      await t.sleep(1000 / (taps || 2));
    }
    console.log('     up after', taps ? k + ' taps' : 'no tap', JSON.stringify(await toy()));
    await t.sleep(2600);
    await t.shot('tmp-shots/ride-hill-top.png');
    if (await until(async () => (o => o.ph === 'drop' && o.v > 4)(await toy()), 20)) await t.shot('tmp-shots/ride-hill-drop.png');
    await rest.save('tmp-shots/ride-hill.jpg');
    console.log((await js(`__p.toy('kermis')`)).step === 'done' ? 'ok   at the jetty' : 'FAIL not at the jetty', JSON.stringify(await toy()));
    await t.shot('tmp-shots/ride-hill-1.png');
    // (the other islands were out of the picture up there: are they all back, with everybody on them?)
    if (process.env.BACK) {
      const [cx, cz] = process.env.BACK.split(',').map(Number);
      await t.sleep(2500);
      await t.ev(`__p.placeAt(${cx}, ${cz})`);
      await t.sleep(5000);
      await t.shot('tmp-shots/ride-back.png');
    }
  } else {
    await reel.save(`tmp-shots/ride-${only}.jpg`);
    if (only === 'cart') console.log((await until(async () => !(await toy()).ph, 15)) ? 'ok   home' : 'FAIL not home', JSON.stringify((await js('__p.info()')).girl));
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 400));
}
