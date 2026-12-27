// The skipping stones on the village's south point (game/skipstones.js): by a tap, by a flick, too slow, and so far that the fish throws it back.
//   node cdp.mjs tests/t-dorp-skip.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  const ok = (what, good, ...a) => console.log(good ? 'ok  ' : 'FAIL', what, ...a),
    st = () => t.ev(`__p.toy('ketsen')`),
    at = q => t.ev(`__p.point(${q[1]}, ${q[2]}, ${q[3]})`),
    mouse = (type, x, y) => t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 }),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        if (f(await st())) return true;
        await t.sleep(200);
      }
      return false;
    },
    flick = async (i, dx, dy, ms) => {
      const [x, y] = await at((await st()).stones[i]);
      await mouse('mousePressed', x, y);
      for (let k = 1; k <= 6; k++) {
        await mouse('mouseMoved', x + (dx * k) / 6, y + (dy * k) / 6);
        await t.sleep(ms / 6);
      }
      await mouse('mouseReleased', x + dx, y + dy);
    };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info && __p.toy)')); i++) await t.sleep(300);
  await t.sleep(1200);
  await t.ev('__p.placeAt(-3.2, 26.4)');
  await t.sleep(2500);
  await t.shot('tmp-shots/skip-0.png');
  await t.click(...(await at((await st()).stones[2])));
  ok('a tap: she throws it', await until(q => q.thrown === 1, 6));
  await until(q => q.skips >= 2, 3);
  await t.shot('tmp-shots/skip-1.png');
  ok('it skips and goes down', await until(q => q.last >= 2, 5), (await st()).last);
  await flick(0, 30, 20, 700);
  ok('slow: hardly', await until(q => q.thrown === 2, 3));
  await t.sleep(900);
  console.log('slow gave', (await st()).last, JSON.stringify((await st()).stones[0]));
  await flick(3, 190, 25, 90);
  await until(q => q.thrown === 3, 3);
  await t.sleep(250);
  await t.shot('tmp-shots/skip-2.png');
  ok('a hard flick goes far', await until(q => q.best >= 7, 5), (await st()).best);
  ok('the fish', await until(q => q.fish === 1, 5));
  await t.sleep(750 / (+process.env.SPEED || 3));
  for (const k of [3, 4, 5]) {
    await t.shot(`tmp-shots/skip-${k}.png`);
    await t.sleep(120);
  }
  ok('all five lie there again', await until(q => q.stones.every(s => s[0] === 'home'), 12));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
