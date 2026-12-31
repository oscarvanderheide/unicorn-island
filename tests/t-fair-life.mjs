// What the guests of the fair's square do by themselves (game/fair-life.js), in strips of pictures by the game's own clock, at normal speed.
//   ONLY=wide   the whole square from its middle, a picture every 1.5 seconds: how many are about at once
//   ONLY=stelten|zebra|nijlpaard   one of them close up (her on stilts also: a tap halfway, and the parade)
import { film } from './film.mjs';
export default async function (t) {
  const only = process.env.ONLY,
    O = [155.05, 53.53],
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    busy = () => js(`__p.toy('bezig')`),
    ok = (c, m, ...x) => console.log(c ? 'ok   ' : 'FAIL ', m, ...x.map(q => JSON.stringify(q))),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await t.sleep(100);
      }
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(1500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: together again')`);
  await ready();
  await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
  const put = async (x, z) => {
    await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`);
    await t.sleep(1800);
  };
  await put(-3, 20.6);
  if (!only || only === 'wide') {
    const reel = await film(t, { every: 1.5, n: 20, crop: [150, 20, 480, 270], cols: 4, scale: 0.8, info: "__p.toy('bezig').who.join(' ')" });
    await reel.save('tmp-shots/life-wide.jpg');
  }
  const go = n => t.ev(`(__p.toyDo('bezig', 'go', '${n}'), true)`),
    over = async n => ok(await until(async () => !(await busy()).who.includes(n), 25), 'home again: ' + n, (await busy()).at),
    // (nobody by themselves from there on: `go` holds the others)
    alone = async n => {
      await until(async () => !(await busy()).who.length, 25);
      await go(n);
      await until(async () => (await busy()).who.includes(n), 25);
    };
  if (only === 'stelten') {
    await alone('stelten');
    await until(async () => (await busy()).pose[4] === 13, 15);
    await t.shot('tmp-shots/life-hat.png');
    await t.sleep(2600);
    // a tap on her halfway home: her own joke, and on; and the parade waits till she is home
    const [x, z] = (await busy()).at[4],
      s = await js(`__p.screenOf(${O[0] + x}, 1.6, ${O[1] + z})`);
    await t.click(s[0], s[1]);
    await t.sleep(300);
    ok((await js(`__p.toy('plein')`)).acts[4].on, 'a tap halfway is her own joke');
    await over('stelten');
    // (she stands in the way: round her. She waits till the popcorn cart is home)
    await put(-1.7, 15.3);
    await alone('stelten');
    const reel = await film(t, { every: 0.5, n: 21, crop: [250, 60, 260, 190], cols: 7, scale: 0.9 });
    await reel.save('tmp-shots/life-round.jpg');
    await t.ev(`(__p.toyDo('optocht', 'go'), true)`);
    ok(await until(async () => (await js(`__p.toy('optocht')`)).does, 30), 'the parade waits for her, and comes', await busy());
  }
  if (only === 'zebra') {
    await alone('zebra');
    const reel = await film(t, { every: 0.5, n: 28, crop: [430, 160, 200, 110], cols: 7, scale: 1.2 });
    await reel.save('tmp-shots/life-zebra.jpg');
    await over('zebra');
    await go('zebra');
    const near = await film(t, { every: 0.07, n: 16, crop: [430, 190, 120, 70], cols: 8, scale: 1.6 });
    await near.save('tmp-shots/life-zebra-trot.jpg');
    await until(async () => (await busy()).pose[5] === 17, 12);
    await t.sleep(700);
    await t.shot('tmp-shots/life-petal.png');
  }
  if (only === 'nijlpaard') {
    await alone('nijlpaard');
    const reel = await film(t, { every: 0.12, n: 32, crop: [235, 110, 120, 70], cols: 8, scale: 1.6 });
    await reel.save('tmp-shots/life-hippo.jpg');
    await over('nijlpaard');
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 300));
}
