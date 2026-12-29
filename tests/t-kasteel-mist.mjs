// The cloud over the castle island (game/mist.js), at the size of a phone lying down.
//   PART=dal    the arch still shut: where she lands, and the island from over the sea and from the air
//   PART=tuin   the arch open: the gardens, the maze and its stairs, on foot, and the air above them
//   PART=boot   from the rowing boat, south and west of the island
//   PART=wei    from another island: AT=x,z in the castle's own measure, EVE=1 in the evening
//   PART=mama   mama above the tower, at the end of the first ride (fair-jetty.js)
//   PART=dal node cdp.mjs tests/t-kasteel-mist.mjs
export default async function (t) {
  const part = process.env.PART || 'dal';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(900);
  };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  const story = {
    dal: 'The castle island',
    tuin: 'The castle island: the arch is open',
    boot: 'By boat to the castle: on the way',
    wei: 'The castle island',
    mama: 'The fair: the star is hers, the sea is open'
  }[part];
  await t.ev(`__p.story(${JSON.stringify(story)})`);
  await t.sleep(2500);
  await ready();
  await t.ev(`__p.watch('excuse', 900)`);
  const [ox, oz] = await t.ev(`((p) => [p.start[0] + 21.2, p.start[1] - 9])(__p.places('kasteel'))`);
  const shot = n => t.shot(`tmp-shots/mist-${part}-${n}.png`);
  const at = async (n, x, z) => {
    await t.ev(`__p.placeAt(${ox + x}, ${oz + z})`);
    await t.sleep(3500);
    await shot(n);
  };
  const up = async () => {
    await t.ev('(__p.ride().on || __p.mount(), true)');
    await t.sleep(1200);
    await t.ev('__p.fly()');
    await t.sleep(2500);
  };
  const over = async (n, x, z, s = 9000) => {
    await t.ev(`__p.flyTo(${ox + x}, ${oz + z})`);
    await t.sleep(s);
    await shot(n);
  };
  if (part === 'dal') {
    await t.sleep(1500);
    await shot('start');
    // (her first steps to the dragon: the mist over the mill gives way)
    await t.ev(`__p.walkTo(${ox - 19.2}, ${oz + 9})`);
    await t.sleep(1700);
    await shot('stap');
    await t.sleep(3500);
    await shot('molen');
    console.log(JSON.stringify(await t.ev(`__p.toy('orde').mist`)));
    await up();
    await over('zee', -14, 27, 12000);
    // (FEW=1: only the valley and the first look from the sea)
    if (process.env.FEW) return;
    await over('meer', 6, 9, 7000);
    await over('hof', 2, -14, 7000);
    await over('burcht', 2, -21, 5000);
    await over('west', -40, -4, 14000);
  } else if (part === 'tuin') {
    await at('boog', -9.9, 7.8);
    await at('meer', 0, 3);
    await at('doolhof', 2, -2);
    await at('trap', 2, -6.6);
    await at('trap2', 2, -11);
    await at('hof', 2, -13.6);
  } else if (part === 'mama') {
    await t.ev(`__p.toyDo('steiger', 'play')`);
    for (const s of [16.4, 19, 22.5]) {
      for (let i = 0; i < 200 && !((await t.ev(`__p.toy('steiger').t`)) > s); i++) await t.sleep(200);
      await shot('ster' + Math.floor(s));
    }
  } else if (part === 'boot') {
    console.log(JSON.stringify(await t.ev(`__p.toy('boot')`)).slice(0, 400));
    const [x, z] = (process.env.AT || '-4,24').split(',').map(Number);
    await t.sleep(4000);
    await shot('begin');
    for (let i = 0; i < 2; i++) {
      await t.ev(`__p.sail(${ox + x}, ${oz + z})`);
      await t.sleep(14000);
      await shot('zee' + i);
      console.log(JSON.stringify(await t.ev(`__p.info().girl`)), ox, oz);
    }
    await t.ev('__p.evening()');
    await t.sleep(1500);
    await shot('avond');
  } else {
    const [x, z] = (process.env.AT || '-45,-8').split(',').map(Number);
    if (process.env.EVE) await t.ev('__p.evening()');
    await at('ver', x, z);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|THREE/i.test(l) && !/404/.test(l)).slice(0, 4)));
}
