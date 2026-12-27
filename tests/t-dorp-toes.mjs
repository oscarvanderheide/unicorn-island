// The stepping stones to the broad rock and the fish that tickle her toes there (game/cove.js, game/tickletoes.js).
//   node cdp.mjs tests/t-dorp-toes.mjs      WHO=fenna for the other girl. tmp-shots/toes-*.png
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base}?test&set=dorp&who=${process.env.WHO || 'anna'}`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  const st = () => t.ev(`__p.toy('tenen')`),
    say = (ok, what, more) => console.log(ok ? 'ok   ' : 'FAIL ', what, JSON.stringify(more ?? '')),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        const q = await st();
        if (f(q)) return q;
        await t.sleep(200);
      }
      return null;
    },
    girl = () => t.ev('__p.info().girl.slice(0, 3)');
  await t.ev('__p.placeAt(-16.7, 13.0)');
  await t.sleep(1200);
  const r = await film(t, { every: 0.12, n: 32, crop: [200, 40, 350, 230], cols: 8, scale: 1 });
  await t.ev('__p.walkTo(-20.2, 17.3)');
  await r.save('tmp-shots/toes-cross.jpg');
  await t.sleep(2500);
  say((await girl())[0] < -19, 'over the stones', await girl());
  await t.shot('tmp-shots/toes-rock.png');
  // how they swim, dip under and come up
  const s1 = await film(t, { every: 0.25, n: 18, crop: [150, 90, 330, 160], cols: 6, scale: 2 });
  await s1.save('tmp-shots/toes-swim.jpg');
  // (a real tap on the fish)
  const fishAt = await t.ev('__p.point(-22.45, -0.5, 17.9)');
  await t.click(...fishAt);
  say(await until(q => q.mode === 'sit', 6), 'a tap on the fish: she sits', await st());
  const s2 = await film(t, { every: 0.35, n: 36, crop: [220, 90, 260, 150], cols: 6, scale: 2 });
  await until(q => q.at >= 2, 9);
  await t.shot('tmp-shots/toes-nibble.png');
  say(await until(q => q.laughs, 4), 'tickled', await st());
  await t.shot('tmp-shots/toes-giggle.png');
  await until(q => q.big, 12);
  await t.sleep(250);
  await t.shot('tmp-shots/toes-big.png');
  say(await until(q => q.kisses === 1, 4), 'the big one', await st());
  await t.sleep(250);
  await t.shot('tmp-shots/toes-leap.png');
  await t.sleep(2500);
  await s2.save('tmp-shots/toes-reel.jpg');
  // a real tap on the water before her: she kicks, and they are off
  const [x, y] = await t.ev('(() => { const q = __p.toy("tenen").toes; return __p.point(q[0] - 0.5, -0.5, 17.9); })()');
  await t.click(x, y);
  await t.sleep(150);
  await t.shot('tmp-shots/toes-kick.png');
  say((await st()).kicks === 1, 'kicks', await st());
  // the stick to the right: up again
  await t.ev(`__p.keys(['d'])`);
  await t.sleep(400);
  await t.ev('__p.keys([])');
  await t.sleep(1200);
  say((await st()).mode === null, 'stands on the rock', [await girl(), await st()]);
  await t.shot('tmp-shots/toes-up.png');
  // walking on over the edge of the rock
  await t.ev(`__p.keys(['a'])`);
  say(await until(q => q.mode === 'sit', 4), 'the stick over the edge: she sits', await st());
  const n = (await st()).sits;
  await t.sleep(1200);
  say((await st()).mode === 'sit' && (await st()).sits === n, 'and stays there with the stick held', await st());
  await t.ev('__p.keys([])');
  await t.sleep(900);
  await t.ev(`__p.keys(['d'])`);
  await t.sleep(400);
  await t.ev('__p.keys([])');
  await t.sleep(900);
  // riding: the tap gets her off and she sits, and the unicorn makes room
  await t.ev('(__p.mount(), true)');
  await t.sleep(700);
  await t.click(...(await t.ev('__p.point(-22.45, -0.5, 17.9)')));
  say(await until(q => q.mode === 'sit', 6), 'from the unicorn: she sits', [await st(), await t.ev('__p.ride().on')]);
  await t.sleep(1500);
  await t.shot('tmp-shots/toes-rode.png');
  await t.ev(`__p.keys(['d'])`);
  await t.sleep(400);
  await t.ev('__p.keys([])');
  await t.sleep(900);
  await t.shot('tmp-shots/toes-rode-up.png');
  await t.ev('__p.walkTo(-16.9, 13.0)');
  for (let i = 0; i < 40 && (await girl())[1] > 13.8; i++) await t.sleep(300);
  say((await girl())[1] < 13.8, 'back on the shore', await girl());
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
