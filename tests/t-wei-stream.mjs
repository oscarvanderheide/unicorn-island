// The meadow's stream, its cove, the spring over the arch and the rope bridge, close by: tmp-shots/stream-<n>.jpg sheet.
// Looks only (the game's own camera at a few spots).   SIZE=1150x820 PICS=1500 node cdp.mjs tests/t-wei-stream.mjs
const SPOTS = (process.env.AT || '27.5,1.5;30.6,4.4;30.4,7.6;31.8,0.3;33.4,0.4;47.9,-0.5;52.6,-7.5;55.9,-7.5').split(';').map(q => q.split(',').map(Number));
import { writeFileSync } from 'node:fs';
export default async function (t) {
  const [w, h] = (process.env.SIZE || '1150x820').split('x').map(Number);
  await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?set=wei&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  await t.ev(`window.__tile = (() => { const c = document.createElement('canvas'), tw = 750, th = Math.round(tw * ${h} / ${w}); c.width = tw * 2; c.height = th * ${Math.ceil(SPOTS.length / 2)}; const g = c.getContext('2d'); let n = 0;
    return { add: () => new Promise(r => requestAnimationFrame(() => { g.drawImage(document.querySelector('canvas'), (n % 2) * tw, Math.floor(n / 2) * th, tw - 3, th - 3); n++; r(1); })), out: () => c.toDataURL('image/jpeg', 0.85) }; })(), 1`);
  for (const [x, z] of SPOTS) {
    await t.ev(`__p.placeAt(${x + 44.15}, ${z + 1.53})`);
    await t.sleep(4500);
    await t.ev('__tile.add()');
    console.log(x, z, await t.ev(`JSON.stringify(__p.info().girl.map(v => +v.toFixed(2)))`));
  }
  writeFileSync(`tmp-shots/stream-${w}.jpg`, Buffer.from((await t.ev('__tile.out()')).split(',')[1], 'base64'));
}
