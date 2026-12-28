// The drawing on the wall of the egg's cave (set-hol.js, mural.js): after the egg her sister comes in, finds the drawing and
// beckons; the way runs red and fades; she touches the egg on it, the girl the bridge, who then thinks of the pumpkin; they do not know what to do; the fortune teller then shows
// the witch; the pumpkin itself makes her wonder too. Stills: tmp-shots/mural-*
//   node cdp.mjs tests/t-paper-mural.mjs     ONLY=film|egg|walk|ball|pumpkin   WHO=fenna: she plays
export default async function (t) {
  const only = process.env.ONLY || '',
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 10; i++) {
      if ((await t.ev(expr)) === true) return true;
      await t.sleep(100);
    }
    return false;
  };
  const point = async name => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${process.env.WHO ? "&who=" + process.env.WHO : ""}`);
    await until('!!window.__p', 20);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), `story point "${name}"`);
    await t.sleep(2500);
    await until('!!window.__p', 20);
    await t.sleep(1500);
  };
  const hol = () => t.ev(`__p.toy('hol')`);
  if (!only || only === 'film') {
    await point('The drawing on the cave wall: the way to the mountain');
    await t.shot('tmp-shots/mural-0in.png');
    ok(await until(`__p.toy('hol').mural === 'call'`, 25), 'she finds the drawing, and calls');
    await t.sleep(200);
    await t.shot('tmp-shots/mural-2call.png');
    await t.sleep(420);
    await t.shot('tmp-shots/mural-2call2.png');
    ok(!(await t.ev('__p.info().playing')), 'she herself is free meanwhile');
    // no way out before it is seen: she walks at the opening, on her own feet
    ok((await hol()).shut, 'the petals are shut behind her sister');
    await t.ev(`__p.keys(['a'])`);
    await t.sleep(3500);
    await t.shot('tmp-shots/mural-2shut.png');
    await t.ev(`__p.keys([])`);
    ok((await hol()).held && !(await t.ev('__p.info().playing')), 'and she cannot leave');
    const [x, y] = await t.ev(`__p.screen('muurtekening')`);
    await t.click(x, y);
    ok(await until(`__p.toy('hol').mural === 'film'`, 8), 'a tap on the drawing: she walks up, and they look');
    // (beat by beat: a still when each is well under way)
    for (const b of ['way', 'along', 'reach', 'joy', 'cross', 'bridge', 'pumpkin', 'down', 'dots']) {
      ok(await until(`__p.toy('hol').beat === '${b}'`, 20), `the beat '${b}'`);
      await t.sleep({ way: 5000, reach: 2300, bridge: 1500, pumpkin: 3000, dots: 2000 }[b] || 500);
      if (b === 'way') {
        const r = (await hol()).red;
        ok(r.way > 0 && r.wayRed === 1 && !r.egg && !r.bridge, 'the way turns red first, the egg not yet');
      }
      if (b === 'along') ok(!(await hol()).red.wayRed, 'the red way is gone before they walk');
      if (b === 'reach') ok((await hol()).red.egg > 0 && !(await hol()).red.bridge, 'the egg turns red, and only the egg');
      if (b === 'bridge') ok((await hol()).red.bridge > 0, 'the bridge turns red under her finger');
      await t.shot(`tmp-shots/mural-4${b}.png`);
    }
    ok(await until(`!__p.info().playing`, 10), 'the film ends');
    await t.sleep(900);
    await t.shot('tmp-shots/mural-9away1.png');
    await t.sleep(900);
    await t.shot('tmp-shots/mural-9away2.png');
    ok(await until(`!__p.toy('hol').mural`, 10), 'her sister is out through the opening');
    ok(!(await hol()).shut && !(await hol()).held, 'the petals are open again');
    const g = await t.ev('__p.gear()');
    ok(g.sawMural && g.sawPumpkin, 'both kept');
    await t.sleep(4000);
    await t.shot('tmp-shots/mural-9after.png');
    ok(!(await hol()).mural, 'and it does not start again by itself');
    await t.click(...(await t.ev(`__p.screen('muurtekening')`)));
    ok(await until(`__p.toy('hol').mural === 'own'`, 8), 'a tap on it later: a look of her own');
    ok(await until(`__p.toy('hol').wonders`, 45), 'and she wonders again');
    await t.sleep(600);
    await t.shot('tmp-shots/mural-10own.png');
    ok(await until(`!__p.info().playing`, 8), 'which ends too');
  }
  // from before the egg: she takes it, and her sister strolls in meanwhile
  if (!only || only === 'egg') {
    await point('The cave, its three puzzles solved: to the egg');
    ok((await hol()).opened.every(Boolean) && (await hol()).egg, 'the ways are open, the egg still in its nest');
    await t.shot('tmp-shots/egg-start.png');
    // (through the last opening, by a tap on it)
    await t.ev(`__p.tap('holpoort2')`);
    ok(await until(`__p.toy('hol') && __p.info().girl[0] > __p.places('hol').nest[0] - 2.6`, 12), 'she walks through to the egg');
    const n = (await t.ev(`__p.places('hol')`)).nest;
    await t.ev(`__p.placeAt(${n[0] - 0.9}, ${n[1] + 0.5})`);
    await t.sleep(3000);
    await t.ev(`__p.tap('nestei')`);
    ok(await until(`__p.toy('hol').mural === 'in'`, 12), 'her sister comes in while the egg is taken');
    for (let i = 0; i < 8; i++) {
      await t.sleep(1100);
      console.log(JSON.stringify(await t.ev(`[__p.toy('hol').mural, __p.toy('hol').taking]`)));
      await t.shot(`tmp-shots/egg-${i}.png`);
    }
  }
  if (!only || only === 'walk') {
    await point('The drawing on the cave wall: the way to the mountain');
    ok(await until(`__p.toy('hol').mural === 'call'`, 25), 'she calls');
    const at = await t.ev(`__p.places('hol').nest`),
      near = [at[0] - 1.35, at[1] - 1.7];
    await t.ev(`__p.placeAt(${near[0]}, ${near[1]})`);
    ok(await until(`__p.toy('hol').mural === 'film'`, 10), 'standing by her sister starts the film, without a tap');
  }
  if (!only || only === 'ball') {
    await point('The drawing on the cave wall: the way to the mountain');
    const k = await t.ev(`__p.places('kat')`);
    await t.ev(`__p.placeAt(${k.start[0]}, ${k.start[1]})`);
    await t.sleep(2500);
    await t.ev(`__p.tap('glazenbol')`);
    ok(await until(`__p.toy('waarzegster').mode === 'purr'`, 12), 'the ball is asked');
    ok((await t.ev(`__p.toy('waarzegster').last`)) === 'heks', 'the fortune teller shows the witch');
    await t.shot('tmp-shots/mural-11ball.png');
  }
  if (!only || only === 'pumpkin') {
    await point('The pumpkin on the bridge');
    await t.ev(`__p.tap('pompoen')`);
    ok(await until(`__p.toy('pompoen').wondering`, 10), 'the pumpkin, before the witch: she wonders');
    ok(!(await t.ev(`__p.toy('pompoen').wishing`)), 'and thinks of no potion and no witch');
    await t.sleep(1900);
    await t.shot('tmp-shots/mural-12pumpkin.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|SyntaxError|TypeError/i.test(l)).slice(0, 4)));
}
