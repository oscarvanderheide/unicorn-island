// The ball pit's hedge with its three animals (game/fair-elephant.js), as she sees it.
//   ONLY=rim SPEED=1 node cdp.mjs tests/t-fair-hedge.mjs   strips of her going over the cushion and standing on it
//   ONLY=balls node cdp.mjs tests/t-fair-hedge.mjs   where every ball lies after a sneeze and two jumps: none in the air or in the hedge
//   ONLY=play SPEED=1 node cdp.mjs tests/t-fair-hedge.mjs   strips of the three and the balls (WHO=heggiraf,hegslak,olifant; MORE=1: tapped three times)
//   ONLY=out node cdp.mjs tests/t-fair-hedge.mjs    by taps out of the pit, round behind the hedge and back
//   ONLY=look node cdp.mjs tests/t-fair-hedge.mjs    the pit from its own picture, and her behind the hedge
import { film } from './film.mjs';
export default async function (t) {
  const only = process.env.ONLY || 'look',
    o = [155.05, 53.53],
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    ready = async () => {
      for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
      await t.sleep(2500);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    put = async (x, z) => {
      await t.ev(`__p.placeAt(${o[0] + x}, ${o[1] + z})`);
      await t.sleep(2200);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  if ((await t.ev(`__p.story('The fair: together again')`)) !== true) console.log('FAIL no such story point');
  await t.sleep(2500);
  await ready();
  for (let i = 0; i < 200 && (await js('__p.info()')).playing; i++) await t.sleep(300);
  // (the first time in the garden they look up at the star: that first)
  await put(-24.4, 23);
  await t.sleep(11000);
  const tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${o[0] + x}, ${y}, ${o[1] + z})`);
      if (!s) return console.log('     not in the picture', x, y, z);
      await t.click(s[0], s[1]);
    },
    me = `(f => [f.x - ${o[0]}, f.z - ${o[1]}, f.y, f.lift || 0, f.hop, f.sink || 0].map(v => +v.toFixed(2)).join(' '))(__p.dbg.figures.find(f => f.kid === __p.who().girl))`;
  if (only === 'rim') {
    for (const [n, from, to] of [['north', [-33.2, 24.4], [-31.6, 26.4]], ['south', [-32.6, 26.6], [-31.6, 24.0]], ['on', [-32.6, 26.6], [-31.6, 25.72]], ['west', [-33.4, 23.6], [-35.25, 23.4]]]) {
      await put(...from);
      const reel = await film(t, { every: 0.12, n: 18, crop: n === 'west' ? [150, 110, 250, 150] : [250, 130, 250, 150], cols: 6, scale: 1, info: me });
      await tap(to[0], 0.05, to[1]);
      await reel.save(`tmp-shots/rim-${n}.jpg`);
    }
  }
  if (only === 'balls') {
    const where = async n => {
      await t.ev(`__p.toyDo('ballenbak', 'where')`);
      console.log(n, JSON.stringify((await js(`__p.toy('ballenbak')`)).where));
    };
    await where('first');
    for (let i = 0; i < 3; i++) await t.ev(`__p.toyDo('olifant', 'tap')`), await t.sleep(700);
    await t.sleep(9000);
    await where('sneeze');
    await t.shot('tmp-shots/balls-sneeze.png');
    for (let i = 0; i < 2; i++) {
      await t.ev(`__p.toyDo('ballenbak', 'jump')`);
      for (let k = 0; k < 60 && (await js('__p.info()')).playing; k++) await t.sleep(300);
      await t.sleep(1500);
    }
    await tap(-34, 0.05, 23);
    await t.sleep(3500);
    await tap(-31.6, 0, 26.6);
    await t.sleep(7000);
    await where('jumps');
    await t.shot('tmp-shots/balls-jumps.png');
  }
  if (only === 'play') {
    // the giraffe and the snail with the balls, and the elephant's trunk: tapped with a finger, once and then on
    await put(-31.6, 24.2);
    for (const [who, crop] of [['heggiraf', [250, 0, 260, 160]], ['hegslak', [330, 0, 260, 160]], ['olifant', [130, 0, 260, 160]]]) {
      if (process.env.WHO && !process.env.WHO.split(',').includes(who)) continue;
      const at = { heggiraf: [-31.75, 1.45, 19.7], hegslak: [-28.9, 1.35, 20.4], olifant: [-34.4, 1.5, 20.5] }[who];
      const reel = await film(t, { every: +process.env.EVERY || 0.25, n: process.env.MORE ? 42 : 24, crop, cols: 6, scale: 1.1, info: `JSON.stringify(__p.toy('${who}')).slice(1, 60).replaceAll('"', '')` });
      if (at) await tap(...at);
      await t.sleep(300);
      console.log(who, 'a finger', JSON.stringify(await js(`__p.toy('${who}')`)));
      if (process.env.MORE) for (let i = 0; i < 2; i++) await t.sleep(900), await t.ev(`__p.toyDo('${who}', 'tap')`);
      await reel.save(`tmp-shots/play-${who}${process.env.MORE ? '-more' : ''}.jpg`);
      await t.sleep(1500);
      console.log(who, 'after', JSON.stringify(await js(`__p.toy('${who}')`)));
    }
  }
  if (only === 'out') {
    // out of the pit by a tap on the lawn: south of it, and round behind the hedge and back
    await put(-31.6, 23.8);
    await t.shot('tmp-shots/hedge-in.png');
    const go = async (n, x, z) => {
      console.log(n, 'tapped at', JSON.stringify(await js(`__p.screenOf(${o[0] + x}, 0, ${o[1] + z})`)));
      await tap(x, 0, z);
      await t.sleep(6500);
      console.log('   she is at', await t.ev(me), 'for', x, z);
    };
    await go('south', -31.6, 26.35);
    await put(-31.7, 18.6);
    await t.shot('tmp-shots/hedge-behind.png');
    await go('from behind, along it', -36.8, 19.4);
    await go('and round to the front', -36.6, 23.6);
  }
  if (only === 'look') {
    for (const [n, x, z] of [['path', -25.4, 23.2], ['in', -31.6, 23.8], ['behind', -31.6, 18.2]]) {
      await put(x, z);
      await t.shot(`tmp-shots/hedge-${n}.png`);
      console.log(n, await t.ev(me), (await js('__p.info()')).shot);
    }
  }
}
