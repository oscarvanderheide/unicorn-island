// The candy island's opening, played as a child would at 750 x 313: the rainbow, the bear round the bend, the three
// hidden cubs (bush, tree, the cart of candy floss), the doors and the first look at the village. Shots: tmp-shots/h-*.png
//   SERVE=<port> PORT=<cdp port> node cdp.mjs tests/t-paper-biscuit.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=strand&bay=eruption&watch');
  const read = async () => await t.ev('({...__p.toy("koek"),pos:__p.info().girl})');
  async function until(fn, n = 80) {
    for (let i = 0; i < n; i++) {
      if (await fn()) return;
      await t.sleep(200);
    }
    throw Error('Timed out: ' + JSON.stringify(await read()));
  }
  await until(() => t.ev('!!window.__p'));
  const [x, z] = await t.ev("__p.places('regenboog').biscuit");
  const shot = async n => {
    const s = await read();
    console.log(n, JSON.stringify([+(s.pos[0] - x).toFixed(1), +(s.pos[1] - z).toFixed(1), s.met, s.cubs, s.open]));
    await t.shot('tmp-shots/h-' + n + '.png');
  };
  const click = async (a, b, c) => {
    const [u, v] = await t.ev('__p.point(' + (x + a) + ',' + b + ',' + (z + c) + ')');
    if (u < 0 || u > 750 || v < 0 || v > 313) throw Error('offscreen ' + [a, b, c, Math.round(u), Math.round(v)]);
    await t.click(u, v);
  };
  // (a tap can fall while the camera still glides: then she taps again, as a child would)
  const move = async (a, c) => {
    for (let go = 1; ; go++) {
      await click(a, 0.03, c);
      try {
        await until(async () => {
          const { pos } = await read();
          return Math.hypot(pos[0] - x - a, pos[1] - z - c) < 1.1;
        }, go < 3 ? 25 : 80);
        break;
      } catch (e) {
        if (go === 3) throw e;
        console.log('  tapped again', a, c);
      }
    }
    await t.sleep(1200);
  };
  const want = async (k, v) => until(async () => (await read())[k] === v);
  await until(() => t.ev('__p.toy("regenboog").landed===1&&!__p.info().playing'), 150);
  await t.sleep(1800);
  await shot('landing');
  await move(-12, 6.3);
  await move(-8, 6.1);
  await shot('path');
  await move(-4.6, 6.6);
  await shot('bend');
  await click(0.85, 0.82, 2.54);
  await want('met', true);
  await t.sleep(1500);
  await shot('meet');
  await t.sleep(2500);
  // west: the bushes, wait for the ears
  await move(-5, 4.4);
  await move(-9, 5.6);
  await move(-12.8, 6.2);
  await t.sleep(4000);
  await shot('bushes');
  await until(async () => (await read()).peek[0] > 0.5, 60);
  await t.shot('tmp-shots/peek-w.png');
  await click(-14.8, 0.8, 3.3);
  await want('cubs', 1);
  await shot('bush-found');
  // east: the trees by the wall
  await move(-9, 5.6);
  await move(-5, 4.4);
  await move(1, 4.5);
  await move(6, 4.5);
  await t.sleep(3500);
  await shot('trees');
  await move(9.6, 7);
  await until(async () => (await read()).peek[1] > 1.3, 60);
  await t.shot('tmp-shots/peek-e.png');
  await click(13.1, 2.2, 3.9);
  await want('cubs', 2);
  await shot('tree-found');
  // the bears' handcart: back past the bear, west along the lane
  await move(8.8, 7.4);
  await move(4, 6.4);
  await move(-0.6, 6.2);
  await move(-3, 6.4);
  await shot('south');
  await move(-6.2, 7);
  await t.sleep(1500);
  await shot('cart');
  const [cx, cz] = (await read()).cart;
  await click(cx, 0.8, cz);
  await until(async () => (await read()).waking);
  await want('cubs', 3);
  await shot('cart-found');
  await move(-2, 6);
  await move(2, 5);
  await t.sleep(2500);
  await shot('family');
  if ((await read()).town) throw Error('Early village');
  await click(0, 1.2, 0);
  await until(async () => (await read()).door > 0.25);
  await shot('part');
  await want('open', true);
  await t.sleep(1500);
  await shot('town');
  // (behind the doors the town itself now, set-regenboog.js 2026-12-18: the film ends, she walks in onto the square)
  for (let i = 0; i < 30 && (await t.ev('!!__p.info().playing')); i++) await t.sleep(500);
  await t.sleep(1200);
  await shot('in');
  const P = await t.ev(`__p.places('regenboog')`);
  await t.ev(`__p.walkTo(${P.square[0]}, ${P.square[1]})`);
  await t.sleep(6000);
  await shot('square');
}
