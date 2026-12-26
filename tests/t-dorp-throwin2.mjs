// Throwing in the village's brook (game/brookplay.js), what goes otherwise: an animal let go on the grass, on a crate, over the far
// bank, a drag broken off, the dog at its kennel; fruit that rolls in; the hedgehog.  ONLY=animals,dog,rest
const ONLY = (process.env.ONLY || 'animals,dog,rest').split(',');
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  const ok = (what, good, ...a) => console.log(good ? 'ok  ' : 'FAIL', what, ...a);
  const st = () => t.ev(`__p.toy('beek')`);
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
  const drag = async (a, b, off) => {
    await mouse('mousePressed', ...a);
    for (let i = 1; i <= 10; i++) {
      await mouse('mouseMoved', a[0] + ((b[0] - a[0]) * i) / 10, a[1] + ((b[1] - a[1]) * i) / 10);
      await t.sleep(50);
    }
    await t.sleep(200);
    if (off) await t.ev(`window.dispatchEvent(new Event('blur'))`);
    await mouse('mouseReleased', ...b);
  };
  const beast = async n => (await st()).animals.find(a => a[0] === n);
  const free = async (n, what) => {
    let q;
    for (let i = 0; i < 100; i++) {
      q = await beast(n);
      if (i > 3 && q[1] === null) break;
      await t.sleep(200);
    }
    ok(`${n}, ${what}: its own again`, q[1] === null, JSON.stringify(q));
  };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info && __p.toy)')); i++) await t.sleep(300);
  await t.sleep(1200);
  await t.ev('__p.placeAt(-6.4, 9.7)');
  await t.sleep(4000);
  const spots = {
    grass: [-6.6, 0.3, 12.2],
    crate: [-5.3, 0.3, 10.4],
    kitchen: [-10.5, 0.7, 10.3],
    'far bank': [-7, 0.2, 4.6]
  };
  if (ONLY.includes('animals'))
    for (const [what, p] of Object.entries(spots)) {
      const q = await beast('boomgaardschaap');
      await drag(await at(q[2], 0.32, q[3]), await at(...p));
      await t.sleep(300);
      await t.shot(`tmp-shots/throwin2-${what.replace(' ', '')}.png`);
      await free('boomgaardschaap', what);
    }
  if (ONLY.includes('dog')) {
    const q = await beast('boomgaardkip');
    await drag(await at(q[2], 0.25, q[3]), await at(-7, 0.6, 7.3), true);
    await free('boomgaardkip', 'a drag broken off');
    await t.ev('__p.placeAt(9.5, 2.2)');
    await t.sleep(4000);
    const d = await beast('hond');
    await drag(await at(d[2], 0.3, d[3]), await at(d[2] - 1.5, 0.3, d[3] + 1.6));
    await t.sleep(400);
    await t.shot('tmp-shots/throwin2-dog.png');
    await free('hond', 'let go on the grass by its kennel');
    const e = await beast('hond');
    await t.click(...(await at(e[2], 0.3, e[3])));
    await t.sleep(2500);
    ok('and it still comes along', (await t.ev(`__p.toy('dog').mode`)) === 'follow', await t.ev(`__p.toy('dog').mode`));
  }
  if (ONLY.includes('rest')) {
    // a tap on an apple: in the brook with it; on the slats: the front drops open
    const n = async () => (await t.ev(`__p.toy('kratten').crates`))[0];
    for (let i = 1; i < 4; i++) {
      await t.click(...(await at(-5.35, 0.36, 10.15)));
      for (let k = 0; k < 25 && !(await t.ev(`__p.toy('fruit').held`)); k++) await t.sleep(200);
      await t.sleep(400);
      await t.click(...(await at(-7.2, 0.02, 7.0)));
      for (let k = 0; k < 25 && (await st()).thrown < i; k++) await t.sleep(200);
    }
    await t.sleep(500);
    await t.shot('tmp-shots/throwin2-apples.png');
    ok(
      'three apples tapped, three in the brook',
      (await st()).afloat.filter(k => k === 'appel').length === 3,
      await n()
    );
    await t.sleep(5500);
    ok('the crate is full again', (await n()) === 8, await n());
    ok('and none lies beside it', (await t.ev(`__p.toy('fruit').loose`)) === 0);
    await t.click(...(await at(-5.35, 0.1, 10.35)));
    await t.sleep(3500);
    ok('the slats tapped: it bursts open', (await t.ev(`__p.toy('kratten').bursts`)) === 1);
    for (let i = 0; i < 3; i++) {
      await t.ev(`__p.toyDo('kratten', 'tapCrate', 0)`);
      await t.sleep(3500);
    }
    const f = await t.ev(`__p.toy('fruit')`);
    console.log('    rolled in', JSON.stringify((await st()).afloat), 'thrown', (await st()).thrown, 'loose', f.loose);
    await t.shot('tmp-shots/throwin2-rolled.png');
    await t.click(...(await at(-10.8, 0.3, 10.56)));
    await t.sleep(900);
    await t.click(...(await at(-10.92, 0.2, 10.5)));
    await t.sleep(300);
    ok('the cupboard is open', (await t.ev(`__p.toy('modderkeuken').open`)) > 0.7);
    await t.shot('tmp-shots/throwin2-hedgehog.png');
  }
}
