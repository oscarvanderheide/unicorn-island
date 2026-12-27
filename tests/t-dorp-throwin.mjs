// Throwing things in the village's brook (game/brookplay.js), with real fingers at a phone's size: out of the crates by tap and by
// drag, colours that mix, held things, fruit, taking out again, the animals.
//   ONLY=tap,colour,held,fruit,raccoon,hen,dog,far,kitchen node cdp.mjs tests/t-dorp-throwin.mjs
const ONLY = (process.env.ONLY || 'tap,colour,held,fruit,raccoon,hen,dog,far,kitchen').split(',');
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  const ok = (what, good, ...a) => console.log(good ? 'ok  ' : 'FAIL', what, ...a);
  const st = () => t.ev(`__p.toy('beek')`);
  const until = async (js, secs = 8) => {
    for (let i = 0; i < secs * 5; i++) {
      if (await t.ev(`(q => ${js})(__p.toy('beek'))`)) return true;
      await t.sleep(200);
    }
    return false;
  };
  const at = (x, h, z) => t.ev(`__p.point(${x}, ${h}, ${z})`);
  const mouse = (type, x, y) =>
    t.send('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      button: 'left',
      buttons: type === 'mouseReleased' ? 0 : 1,
      clickCount: 1
    });
  const drag = async (a, b, shot, n = 9) => {
    await mouse('mousePressed', ...a);
    for (let i = 1; i <= n; i++) {
      await mouse('mouseMoved', a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n);
      await t.sleep(50);
    }
    await t.sleep(250);
    if (shot) await t.shot(`tmp-shots/throwin-${shot}.png`);
    await mouse('mouseReleased', ...b);
  };
  const thing = async (kind, where = 'home') => {
    const q = (await st()).at.find(q => q[0] === kind && q[1] === where);
    return q && at(q[2], q[3], q[4]);
  };
  // (she keeps what she took until the water is tapped)
  const inIt = async () => {
    for (let i = 0; i < 40 && !(await t.ev('__p.holding && __p.holding()')); i++) await t.sleep(200);
    await t.sleep(500);
    await t.click(...(await at(-7.2, 0.02, 7.0)));
  };
  const beast = name => `q.animals.find(a => a[0] === '${name}')`;
  for (const part of ONLY) {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
    for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info && __p.toy)')); i++) await t.sleep(300);
    await t.sleep(1200);
    await t.ev('__p.placeAt(-6.4, 9.7)');
    await t.sleep(4000);
    const home = (await st()).home;
    if (part === 'tap') {
      for (const k of ['steen', 'badeend', 'strandbal', 'geel']) {
        const n = (await st()).thrown;
        await t.click(...(await thing(k)));
        await inIt();
        ok('a tap throws in: ' + k, await until(`q.thrown > ${n}`));
        if (k === 'steen') (await t.sleep(120), await t.shot('tmp-shots/throwin-stone.png'));
        await t.sleep(400);
      }
      await t.shot('tmp-shots/throwin-tap.png');
      ok('afloat', (await st()).afloat.sort().join() === 'badeend,geel,strandbal', (await st()).afloat.join());
      ok('the crates fill again', await until(`q.home === ${home}`, 12), (await st()).home, home);
      const n = (await st()).pokes;
      await t.click(...(await at(-6, 0.02, 6.7)));
      await t.sleep(150);
      ok('a tap on the water', (await st()).pokes > n);
      const d = await thing('badeend', 'water');
      if (d) (await t.click(...d), ok('a tap on the duck', (await st()).pokes > n + 1));
    }
    if (part === 'colour') {
      const w = await at(-8.8, 0.35, 7.4);
      await drag(await thing('geel'), w, 'carry');
      await until('q.thrown > 0');
      await drag(await thing('blauw'), w);
      await until('q.thrown > 1');
      await drag(await thing('roze'), await at(-6.6, 0.35, 7.5));
      await t.sleep(7000);
      await t.shot('tmp-shots/throwin-colour.png');
      console.log(JSON.stringify((await st()).hues));
      const a = await at(-8, 0.02, 6.9),
        b = await at(-5.5, 0.02, 7.8);
      await drag(a, b, 'pull');
      await t.sleep(400);
      const f = (await thing('roze', 'water')) || (await thing('geel', 'water'));
      await drag(f, await at(-7.2, 0.3, 12.0));
      ok(
        'taken out again, it lies in the grass',
        await until('q.lying.length === 1 && q.out === 1', 4),
        JSON.stringify((await st()).lying)
      );
    }
    if (part === 'held') {
      const got = await t.ev(`__p.holdFlower ? (__p.holdFlower('rose'), 'yes') : 'no door'`);
      await t.sleep(700);
      await t.click(...(await at(-7.7, 0.02, 7.0)));
      ok('a flower she holds', await until('q.thrown === 1'), got, JSON.stringify((await st()).afloat));
      await t.sleep(1500);
      await t.shot('tmp-shots/throwin-held.png');
    }
    if (part === 'fruit') {
      const a = await at(-5.35, 0.3, 10.15);
      await drag(a, await at(-7, 0.35, 7.4));
      ok('an apple out of its crate', await until('q.afloat.includes("appel")'), JSON.stringify((await st()).afloat));
      await t.sleep(600);
      await t.shot('tmp-shots/throwin-fruit.png');
      await drag(await thing('appel', 'water'), await at(-6.6, 0.3, 12.3));
      await t.sleep(900);
      const f = await t.ev(`__p.toy('fruit')`);
      ok('and out again onto the grass', f.loose === 1 && !(await st()).afloat.length, f.loose);
      const q = f.at.find(b => b[3] === 'loose');
      if (q) {
        await t.click(...(await at(q[0], 0.12, q[1])));
        for (let i = 0; i < 20 && !(await t.ev(`__p.toy('fruit').held`)); i++) await t.sleep(200);
        await t.sleep(500);
        ok('in her hand', await t.ev(`!!__p.toy('fruit').held`), JSON.stringify((await st()).animals));
        await t.shot('tmp-shots/throwin-inhand.png');
        await t.click(...(await at(-5.4, 0.02, 7.2)));
        ok(
          'held, it goes in with a tap on the water',
          await until('q.thrown > 1'),
          JSON.stringify([await t.ev(`__p.toy('fruit')`), await t.ev('__p.info()')]).slice(0, 900)
        );
      }
    }
    for (const [p, name] of [
      ['raccoon', 'wasbeer'],
      ['hen', 'boomgaardkip'],
      ['dog', 'hond']
    ])
      if (part === p) {
        const me = beast(name);
        if (p === 'dog') {
          await t.ev('__p.placeAt(9.5, 2.2)');
          await t.sleep(2500);
          const q = (await st()).animals.find(a => a[0] === name);
          await t.click(...(await at(q[2], 0.35, q[3])));
          await t.sleep(600);
          await t.ev('__p.placeAt(-6.7, 12.3)');
          await t.ev(`__p.watch('excuse', 6)`);
          await t.sleep(6500);
        }
        // (the hen may be on her way to the apples, to show what the brook is for)
        await until(`${me}[1] === null`, 20);
        const q0 = (await st()).animals.find(a => a[0] === name);
        const a = await at(q0[2], 0.32, q0[3]);
        await drag(a, await at(-7.6, 0.6, 7.3), p + '1', 14);
        ok(p + ' goes in', await until(`${me}[1] === 'swim'`, 4));
        await t.sleep(900);
        await t.shot(`tmp-shots/throwin-${p}2.png`);
        // (the page itself all but stops the clock in each state, so a slow machine misses none)
        for (const [state, n, secs] of [
          ['drip', 3, 0.3],
          ['shake', 6, 0.5],
          ['after', 4, 0.3]
        ]) {
          await t.ev(`{ const b = q => ${me}, see = () => { const s = b(__p.toy('beek'))[1];
            s === '${state}' ? ((window.__saw = s), setTimeout(() => __p.speed(0.01), ${secs * 1000})) : requestAnimationFrame(see); };
            window.__saw = null; __p.speed(1); see(); }`);
          let saw = false;
          for (let i = 0; i < 150 && !saw; i++) (await t.sleep(200), (saw = await t.ev(`window.__saw === '${state}'`)));
          ok(p + ': ' + state, saw);
          await t.sleep(secs * 1000 + 200);
          await t.shot(`tmp-shots/throwin-${p}${n}.png`);
        }
        await t.ev('__p.speed(1)');
        ok('and is its own again', await until(`${me}[1] === null`, 28), JSON.stringify((await st()).animals));
        if (p !== 'dog') {
          const q = (await st()).animals.find(a => a[0] === name);
          await t.click(...(await at(q[2], 0.32, q[3])));
          ok('a tap: she throws it', await until(`${me}[1] === 'raise'`, 8));
          await t.sleep(500);
          await t.shot(`tmp-shots/throwin-${p}5.png`);
          await inIt();
          ok('in it goes', await until(`${me}[4] === 2`, 4));
        }
      }
    if (part === 'kitchen') {
      const k = () => t.ev(`__p.toy('modderkeuken')`),
        X = -10.5,
        Z = 10.3;
      await t.click(...(await at(X - 0.41, 1.06, Z - 0.17)));
      await t.sleep(150);
      ok(
        'a pan swings',
        (await k()).pans.some(a => Math.abs(a) > 0.05),
        JSON.stringify((await k()).pans)
      );
      for (let i = 0; i < 2; i++) (await t.click(...(await at(X - 0.46, 0.84, Z + 0.1))), await t.sleep(200));
      ok('the spoon goes round', (await k()).whirl > 5, (await k()).whirl);
      await t.click(...(await at(X - 0.3, 0.3, Z + 0.26)));
      await t.sleep(900);
      ok('the cupboard opens', (await k()).open > 0.8);
      await t.shot('tmp-shots/throwin-kitchen1.png');
      for (let i = 1; i < 3; i++) {
        await t.click(...(await at(X + 0.48, 0.12, Z + 0.26)));
        await t.sleep(2600);
        ok('a cake', (await k()).baked === i);
        await t.shot(`tmp-shots/throwin-kitchen${i + 1}.png`);
      }
      ok('the first one made room', (await st()).afloat.includes('taart'), JSON.stringify((await st()).afloat));
      await t.click(...(await thing('taart')));
      await inIt();
      ok('she throws the cake', await until('q.byHand === 1'));
      await t.sleep(1800);
      await t.shot('tmp-shots/throwin-kitchen4.png');
    }
    if (part === 'far') {
      // down the stream, under the footbridge and out to sea
      await t.click(...(await thing('strandbal')));
      await inIt();
      await until('q.thrown > 0');
      let seen = 0;
      for (let i = 0; i < 260 && !(await st()).sea; i++) {
        const q = (await st()).at.find(a => a[0] === 'strandbal' && a[1] === 'water');
        if (q && q[2] > -2.2 && q[2] < -1.4 && !seen++) await t.shot('tmp-shots/throwin-bridge.png');
        await t.sleep(400);
      }
      ok('out at sea', (await st()).sea === 1, JSON.stringify(await st()).slice(0, 200));
    }
  }
}
