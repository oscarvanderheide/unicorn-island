// The mountain's monkeys (game/monkeys.js), as strips of pictures: tmp-shots/ap-<part>-<n>.jpg
//   ONLY=place,mimic,climb,swing,mum,kid   node cdp.mjs tests/t-wei-monkeys.mjs
//   NOUNI=1: before the egg has hatched    KID=fenna
import { film } from './film.mjs';
const O = [50.15, 1.53]; // (the spots below are from before the mountain moved six steps east: 44.15 + 6)
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const url = `http://127.0.0.1:${process.env.SERVE}/game/`,
    parts = (process.env.ONLY || 'place,mimic,climb,swing,mum,kid').split(',');
  if (process.env.NOUNI || process.env.KID) {
    const save = { v: 1, who: process.env.KID || 'anna', stage: process.env.NOUNI ? 'zoek' : 'baby', gear: { oars: true, island: true }, seen: ['ei', 'eiland', 'buiten'], where: [50.6, 0.6], isle: ['wei', 44.15, 1.53] };
    await t.go(url + '?test');
    await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify(${JSON.stringify(save)}))`);
    await t.go(url + '?test&load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
  } else await t.go(url + '?test&set=wei');
  // (a busy machine takes its time over the world)
  for (let i = 0; i < 240 && (await t.ev('!!window.__p')) !== true; i++) await t.sleep(900);
  const st = async k => JSON.stringify((await t.ev(`__p.toy('apen')`))[k]);
  const stand = async (x, z, s = 3) => { await t.ev(`__p.watch('excuse', 3); __p.placeAt(${x + O[0]}, ${z + O[1]})`); await t.sleep(s * 1000); };
  const until = async (c, s) => { for (let i = 0; i < s * 4; i++) { if (await t.ev(c)) return true; await t.sleep(250); } return false; };
  const reel = async (name, secs, crop, tap, info = "''", n = 16) => {
    const r = await film(t, { every: secs / n, n, cols: 4, crop, scale: 1.25, info });
    if (tap) await t.ev(`__p.tap('${tap}')`);
    await r.save(`tmp-shots/ap-${name}.jpg`);
  };
  if (parts.includes('place')) {
    for (const [n, x, z] of [['climb', 50.6, -3.9], ['basin', 54.6, 0.2], ['view', 47.8, -0.4], ['ledge', 50.4, -6.6], ['bridge', 52.9, -7.6], ['mid', 54.8, -7.5], ['goat', 58.6, -7.2]]) {
      await stand(x, z, 4.5); await t.shot(`tmp-shots/ap-place-${n}.png`);
    }
    console.log(JSON.stringify(await t.ev(`__p.toy('apen')`)));
  }
  if (parts.includes('mimic')) {
    await stand(52.0, -3.2);
    for (const k of [1, 2, 3]) { await reel('mimic-' + k, 5, [200, 20, 420, 270], 'naaap'); console.log(k, await st('naaap')); await t.sleep(1200); }
    await reel('mimic-idle', 14, [200, 20, 420, 270], null);
  }
  if (parts.includes('climb')) {
    await stand(50.4, -3.9);
    await reel('climb', 9, [150, 0, 450, 313], 'klimwand1'); console.log(await st('naaap'));
  }
  if (parts.includes('swing')) {
    await stand(53.0, -7.5);
    await reel('swing-0', 3, [330, 60, 420, 250], null);
    for (const k of [1, 2]) { await reel('swing-' + k, 3, [330, 60, 420, 250], 'slingeraap'); console.log(k, await st('slingeraap')); }
    for (let k = 0; k < 6 && (await t.ev(`__p.toy('apen').slingeraap.flights`)) < 1; k++) { await t.ev(`__p.tap('slingeraap')`); if (k < 1) await t.sleep(700); else break; }
    const r = await film(t, { every: 0.3, n: 32, cols: 5, crop: [330, 30, 420, 283], scale: 0.9, info: `__p.toy('apen').slingeraap.mode + ' ' + __p.toy('apen').slingeraap.amp` });
    await t.ev(`__p.tap('slingeraap')`); await r.save('tmp-shots/ap-swing-3.jpg'); console.log(await st('slingeraap'));
  }
  if (parts.includes('mum')) {
    await stand(+(process.env.X || 51.6), +(process.env.Z || -7.4));
    for (const k of [1, 2, 3]) { await reel('mum-' + k, k === 3 ? 13 : 9, [170, 20, 460, 285], 'moederaap', `__p.toy('apen').moederaap.mode`); console.log(k, await st('moederaap')); await t.sleep(1500); }
  }
  if (parts.includes('kid')) {
    await stand(51.4, -6.6);
    for (const [k, s] of [[1, 9], [2, 10], [3, 16]]) { await reel('kid-' + k, s, [250, 0, 420, 313], 'aapkind', `__p.toy('apen').aapkind.mode`, 20); console.log(k, await st('aapkind')); await until(`!__p.toy('apen').aapkind.mode`, 20); }
  }
}
