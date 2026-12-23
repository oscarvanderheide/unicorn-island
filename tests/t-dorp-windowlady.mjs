// The window lady in each of her poses, close by: tmp-shots/lady-<FROM>.png, one sheet. FROM=front|side|flowers|come (how she comes and goes)|night
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, from = process.env.FROM || 'front';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  await t.ev(from === 'side' ? `__p.placeAt(2.6, -1.0)` : `__p.placeAt(0.1, -2.3)`); await t.sleep(1500);
  if (from === 'flowers') await t.ev(`__p.toyDo('bloemenvrouw', 'fill', 'raam', [['rose', 0], ['sun', 0], ['rose', 0]])`);
  // (the camera leans in while `show` holds her there)
  await t.ev(`__p.toyDo('kleed', 'show', 1)`); await t.sleep(5000);
  const [x, y] = await t.ev(`__p.screenOf('raam-raam')`), crop = [Math.max(0, x - 85), Math.max(0, y - 75), 170, 150];
  if (from === 'come') {
    await t.ev(`__p.toyDo('kleed', 'show', -1)`); await t.sleep(2500);
    const r = await film(t, { every: 0.09, n: 20, cols: 5, crop, scale: 2 });
    await t.ev(`__p.toyDo('kleed', 'show', 1, 0.5)`); return r.save('tmp-shots/lady-come.jpg');
  }
  if (from === 'night') {
    const r = await film(t, { every: 0.25, n: 15, cols: 5, crop, scale: 2, info: `JSON.stringify(__p.toy('kleed').mode)` });
    await t.ev(`__p.evening(true)`); return r.save('tmp-shots/lady-night.jpg');
  }
  const r = await film(t, { every: 1, n: 6, cols: 3, crop, scale: 3, info: `(__p.toyDo('kleed', 'show', Math.min(6, 1 + Math.floor((__p.clock() - t0 + 0.5)))), '')` });
  await r.save(`tmp-shots/lady-${from}.jpg`);
  await t.shot(`tmp-shots/lady-${from}.png`);
}
