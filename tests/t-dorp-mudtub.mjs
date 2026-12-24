// The mud tub by the village's brook (game/mudtub.js), with real fingers: earth and water carried over it, fruit out of a crate,
// finds off the bench, stirred thin and stiff, something tapped out again.
//   ONLY=look,stir,arrive,flower,stiff,fruit,held node cdp.mjs tests/t-dorp-mudtub.mjs
const ONLY = (process.env.ONLY || 'look,stir,arrive,flower,stiff,fruit,held').split(',');
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  let bad = 0;
  const ok = (what, good, ...a) => {
    if (!good) bad++;
    console.log(good ? 'ok  ' : 'FAIL', what, ...a);
  };
  const toy = (n = 'moddertobbe') => t.ev(`__p.toy('${n}')`);
  const until = async (js, secs) => {
    for (let i = 0; i < secs * 4; i++) {
      if (await t.ev(js)) return true;
      await t.sleep(250);
    }
    return false;
  };
  const mouse = (type, x, y) =>
    t.send('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      button: 'left',
      buttons: type === 'mouseReleased' ? 0 : 1,
      clickCount: 1
    });
  // (a spot in the world on the screen)
  const at = (x, h, z) => t.ev(`__p.point(${x}, ${h}, ${z})`);
  const G = [0, 0, 0, 1.7];
  const inTub = (x, z) => at(G[0] + x * G[3], G[1], G[2] + z * G[3]);
  const pull = async (a, b, n = 8) => {
    await mouse('mousePressed', ...a);
    for (let i = 1; i <= n; i++) {
      await mouse('mouseMoved', a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n);
      await t.sleep(60);
    }
    await t.sleep(200);
    await mouse('mouseReleased', ...b);
  };
  const stir = async (turns, r = 0.5, shot = null) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push(await inTub(Math.cos((i / 12) * 6.283) * r, Math.sin((i / 12) * 6.283) * r));
    await mouse('mousePressed', ...pts[0]);
    for (let k = 0; k < turns; k++)
      for (let i = 1; i <= 12; i++) {
        await mouse('mouseMoved', ...pts[i]);
        await t.sleep(70);
      }
    if (shot) await t.shot(`tmp-shots/mudtub-${shot}.png`);
    await mouse('mouseReleased', ...pts[12]);
  };
  for (const part of ONLY) {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
    await until('!!(window.__p && __p.info && __p.toy)', 40);
    await t.sleep(1500);
    await t.ev('__p.placeAt(-9.6, 8.55)');
    await t.sleep(4000);
    Object.assign(G, (await toy()).tub);
    const heap = await at(-11.25, 1.05, 9.66),
      pail = await at(-6.75, 0.7, 9.0);
    if (part === 'look') {
      await t.shot('tmp-shots/mudtub-look.png');
      const q = async (x, z) => (await inTub(x, z)).map(Math.round);
      console.log(
        'the mud, in points: ',
        await q(-1, 0),
        await q(1, 0),
        'back and front',
        await q(0, -1),
        await q(0, 1)
      );
      console.log(JSON.stringify(await toy()), JSON.stringify(await toy('kratten')));
    }
    if (part === 'stir') {
      await pull(pail, await inTub(0.3, 0));
      ok('water in', await until("__p.toy('moddertobbe').water === 1", 6));
      await t.sleep(1500);
      await t.click(...pail);
      ok('a tap tips it too', await until("__p.toy('moddertobbe').water === 2", 6));
      for (const x of [-5.84, -5.28, -4.72, -4.16]) await t.click(...(await at(x, 0.52, 9.2)));
      ok('finds in', await until("__p.toy('moddertobbe').dropped === 4", 6), JSON.stringify((await toy()).has));
      await t.sleep(900);
      await t.shot('tmp-shots/mudtub-in.png');
      await stir(2, 0.5);
      const s = await toy();
      ok('it swirls on', s.speed > 0.05, s.speed, 'wet', s.wet);
      await t.shot('tmp-shots/mudtub-stirring.png');
      await t.sleep(900);
      await t.shot('tmp-shots/mudtub-after.png');
      await stir(4, 0.45);
      await t.sleep(700);
      await t.shot('tmp-shots/mudtub-petals.png');
      ok('petals', (await toy()).petalsIn > 0);
    }
    if (part === 'arrive') {
      // from the lawn in front of it: she walks round to its far side while the finger goes on stirring
      await t.ev('__p.placeAt(-6.4, 12.7)');
      await t.sleep(3000);
      await pull(await at(-6.75, 0.7, 9.0), await inTub(0.3, 0));
      ok('water from the other side', await until("__p.toy('moddertobbe').water === 1", 6));
      await t.sleep(1500);
      await stir(2, 0.5);
      ok('stirring while she walks', (await toy()).speed > 0.3, (await toy()).speed);
      await t.shot('tmp-shots/mudtub-arrive1.png');
      await stir(3, 0.5);
      ok('and on', (await toy()).speed > 0.3);
      await t.sleep(2500);
      const { girl, uni } = await t.ev('__p.info()');
      ok('she stands at the far side', girl[1] < 9.2 && girl[0] < -8.5, girl.join(' '));
      ok('and the unicorn not in the tub', Math.hypot(uni[0] - G[0], uni[1] - G[2]) > G[3], uni.join(' '));
      await t.shot('tmp-shots/mudtub-arrive2.png');
    }
    if (part === 'flower') {
      for (const [k, kind] of ['tulip', 'tulip'].entries()) {
        await t.ev(`__p.holdFlower('${kind}')`);
        await t.sleep(1200);
        await t.click(...(await inTub(0.2, 0.1)));
        ok(
          'her flower goes in',
          await until(`__p.toy('moddertobbe').dropped === ${k + 1}`, 6),
          JSON.stringify((await toy()).has)
        );
        await t.sleep(700);
      }
      await t.shot('tmp-shots/mudtub-flower.png');
      for (let i = 0; i < 3 && !(await toy()).petalsIn; i++) await stir(3, 0.45);
      ok('into its petals', (await toy()).petalsIn > 0);
      await t.shot('tmp-shots/mudtub-flower2.png');
      for (let i = 0; i < 5; i++) {
        await t.click(...pail);
        await until(`__p.toy('moddertobbe').water === ${i + 1}`, 8);
      }
      ok('too full: over the edge', (await toy()).over > 0, JSON.stringify([(await toy()).over, (await toy()).level]));
      await t.shot('tmp-shots/mudtub-full.png');
    }
    if (part === 'stiff') {
      await pull(heap, await inTub(-0.3, 0));
      ok('earth in', await until("__p.toy('moddertobbe').earth === 1", 6));
      for (let i = 2; i < 4; i++) {
        await t.sleep(1800);
        await t.click(...heap);
        ok('earth by a tap', await until(`__p.toy('moddertobbe').earth === ${i}`, 6));
      }
      await t.sleep(1500);
      await t.shot('tmp-shots/mudtub-earth.png');
      await stir(1, 0.55);
      await t.sleep(1500);
      const s = await toy();
      ok('it lies still at once', s.speed < 0.05, s.speed, 'wet', s.wet);
      await t.shot('tmp-shots/mudtub-furrow.png');
    }
    if (part === 'fruit') {
      ok('crates full', JSON.stringify((await toy('kratten')).crates) === '[8,8]');
      for (const [k, x] of [-5.95, -4.62].entries()) {
        await pull(await at(x, 0.45, 11.0), await inTub(k ? 0.4 : -0.1, 0.1));
        ok(
          'fruit in',
          await until(`__p.toy('moddertobbe').dropped === ${k + 1}`, 6),
          JSON.stringify((await toy()).has)
        );
        await t.sleep(900);
      }
      await t.shot('tmp-shots/mudtub-fruit.png');
      await stir(3, 0.5);
      await t.sleep(1500);
      await t.shot('tmp-shots/mudtub-fruit2.png');
      const s = await toy(),
        q = s.at[0],
        p = await at(G[0] + q[0] * G[3], G[1] + 0.1, G[2] + q[1] * G[3]);
      await t.click(...p);
      ok('tapped, out it jumps', await until("__p.toy('moddertobbe').out === 1", 3), JSON.stringify(q));
      await t.sleep(300);
      await t.shot('tmp-shots/mudtub-out.png');
      await t.click(...(await at(-5.95, 0.15, 11.2)));
      ok('a crate bursts open', await until("__p.toy('kratten').bursts === 1", 5));
      await t.sleep(1500);
      await t.shot('tmp-shots/mudtub-crate.png');
    }
    if (part === 'held') {
      await t.click(...(await at(-5.95, 0.15, 11.2)));
      await until("__p.toy('fruit').loose >= 6", 8);
      await t.sleep(2500);
      const n = (await toy('fruit')).at.find(a => a[3] === 'loose')[4];
      await t.ev(`__p.tap('${n}')`);
      ok('she has one in her hands', await until("__p.toy('fruit').held", 12), n);
      await t.sleep(900);
      await t.click(...(await inTub(0.2, 0.2)));
      ok('a tap on the tub and it goes in', await until("__p.toy('moddertobbe').dropped === 1", 12));
      await t.ev('__p.placeAt(-9.6, 8.55)');
      await t.sleep(1500);
      for (let i = 0; i < 4; i++) {
        await pull(await at(-4.62 + (i - 1.5) * 0.2, 0.45, 11.0), await inTub(-0.5 + i * 0.3, 0.2));
        await t.sleep(300);
      }
      const was = (await toy()).colour;
      await stir(5, 0.5);
      await t.sleep(600);
      const s = await toy();
      ok('the mud took their colour', s.colour[1] > was[1] + 8, JSON.stringify([was, s.colour]));
      await t.shot('tmp-shots/mudtub-red.png');
      // (how long a frame's work takes)
      const ms = await t.ev(`import('/game/mudtub.js').then(m => {
        const f = m.mudFlow(), a = performance.now();
        for (let i = 0; i < 60; i++) { f.stir(Math.cos(i / 5) / 2, Math.sin(i / 5) / 2, Math.cos((i + 1) / 5) / 2, Math.sin((i + 1) / 5) / 2, 0.016); f.step(0.016); f.draw([]); }
        return (performance.now() - a) / 60;
      })`);
      console.log('ms a frame of stirring', ms);
    }
  }
  console.log(bad ? `${bad} FAIL` : 'all ok');
}
