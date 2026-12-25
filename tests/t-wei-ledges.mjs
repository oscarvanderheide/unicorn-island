// The meadow's mountain, ledge by ledge: what she sees standing at each place, one sheet (tmp-shots/ledges-<width>.jpg),
// and where on the picture the next way up is. SIZE=1150x820 PICS=1500 node cdp.mjs tests/t-wei-ledges.mjs
import { writeFileSync } from 'node:fs';
// (the spots are from before the mountain moved six steps east: 44.15 + 6)
const SPOTS = {
  foot1: [50.2, -4.6],
  basin: [54.6, 0.2],
  reveal: [51.4, -1.2],
  ledge1w: [50.2, -6.1],
  bridgeW: [52.9, -7.5],
  bridge: [54.8, -7.5],
  ledge1e: [57.2, -7.4],
  foot2: [58.0, -8.3],
  ledge2e: [58.0, -9.5],
  pillarsE: [57.3, -11.4],
  ledge2w: [52.2, -11.4],
  foot3: [51.0, -11.5],
  ledge3: [51.0, -12.6],
  foot4: [52.2, -13.0],
  top: [52.2, -14.2]
};
export default async function (t) {
  const [w, h] = (process.env.SIZE || '1150x820').split('x').map(Number);
  await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?set=wei&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  await t.ev(`window.__tile = (() => { const c = document.createElement('canvas'), tw = 375, th = Math.round(tw * ${h} / ${w}); c.width = tw * 4; c.height = th * 4; const g = c.getContext('2d'); let n = 0;
    return { add: name => new Promise(r => requestAnimationFrame(() => { const x = (n % 4) * tw, y = Math.floor(n / 4) * th; g.drawImage(document.querySelector('canvas'), x, y, tw - 3, th - 3); g.fillStyle = '#000'; g.fillRect(x, y, 90, 15); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(name, x + 3, y + 12); n++; r(1); })), out: () => c.toDataURL('image/jpeg', 0.85) }; })(), 1`);
  for (const [name, [x, z]] of Object.entries(SPOTS)) {
    await t.ev(`__p.placeAt(${x + 50.15}, ${z + 1.53})`);
    await t.sleep(4500);
    await t.ev(`__tile.add('${name}')`);
    const s = await t.ev(`JSON.stringify({ shot: __p.info().shot, y: __p.info().girl[2], her: __p.screenOf('girl').map(Math.round), walls: [[50.2,0,-5.4],[58,3.2,-8.9],[51,6.4,-12],[52.2,9.4,-13.6]].map(([x, y, z]) => __p.screenOf(x + 50.15, y + 1.5, z + 1.53).map(Math.round)) })`);
    console.log(name.padEnd(9), s);
  }
  writeFileSync(`tmp-shots/ledges-${w}.jpg`, Buffer.from((await t.ev('__tile.out()')).split(',')[1], 'base64'));
}
