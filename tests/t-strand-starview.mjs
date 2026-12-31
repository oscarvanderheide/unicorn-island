// Up the lighthouse: the view, the star found, the idea. Pictures tmp-shots/starview-*.png   PART=view (stop before finding it), PART=hint (a long wait), PART=joy (the unicorn, SPEED=1), PART=rail WHO=anna|fenna (the whole film as one strip, SPEED=1: is she clear of the rail?)
// The strip of the star coming up needs SPEED=1
import { film } from './film.mjs';
export default async function (t) {
  const until = async (fn, n = process.env.PART === 'joy' ? 3000 : 300) => {
    for (let i = 0; i < n; i++) {
      const v = await fn();
      if (v) return v;
      await t.sleep(process.env.PART === 'joy' ? 40 : 250);
    }
    return null;
  };
  const light = () => t.ev(`__p.toy('vuurtoren')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: process.env.PART === 'joy' ? 1 : 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await until(() => t.ev('!!window.__p'));
  await t.ev(`__p.storyPoint('The beach: the lighthouse blinks')`);
  await t.sleep(3000);
  await until(() => t.ev('!!window.__p'));
  await t.sleep(1500);
  if (process.env.WHO && (await t.ev('__p.who().girl')) !== process.env.WHO) {
    await t.ev('__p.swap()');
    await t.sleep(2500);
  }
  await t.ev(`__p.tap('vuurtoren')`);
  await until(async () => (await light()).mode === 'lamp');
  await t.sleep(2500);
  await t.shot('tmp-shots/starview-lamp.png');
  const px = (x, y, z) => t.ev(`__p.point(${x}, ${y}, ${z})`),
    s = await t.ev(`__p.toy('zeester')`),
    b = await t.ev(`__p.toy('boot').boat`);
  console.log('star at', s.x, s.z, 'on screen', await px(s.x, -0.6, s.z), 'boat on screen', await px(b[0], 0, b[1]), JSON.stringify(await light()));
  if (process.env.PART === 'view') return;
  if (process.env.PART === 'rail') {
    await until(async () => {
      if ((await light()).mode !== 'lamp') return true;
      await t.click(...(await px(s.x, -0.6, s.z)));
      return false;
    });
    const reel = await film(t, { every: 0.15, n: 150, crop: [230, 40, 420, 270], cols: 10, scale: 1 });
    await reel.save(`tmp-shots/rail-${process.env.WHO || 'anna'}.jpg`);
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
    return;
  }
  if (process.env.PART === 'joy') {
    // her baby when the star is found, at SPEED=1
    await until(async () => {
      if ((await light()).mode !== 'lamp') return true;
      await t.click(...(await px(s.x, -0.6, s.z)));
      return false;
    });
    for (const [i, a] of (process.env.AT || '0.3,0.85,1.4,2,2.6,3.1,3.8,4.7,5.2,5.7,7.5,11.1,13.5,20,20.5').split(',').map(Number).entries()) {
      await until(async () => (await light()).t >= a || (await light()).mode !== 'found');
      console.log(a, (await light()).t);
      await t.shot(`tmp-shots/joy-${String(i).padStart(2, '0')}.png`);
    }
    return;
  }
  if (process.env.PART === 'hint') {
    // not found for a long while: its own light at its strongest
    await until(async () => (await light()).t > 46.2);
    await t.shot('tmp-shots/starview-hint.png');
    return;
  }
  // the light swept past it, then resting on it: a strip of its coming up
  await t.click(...(await px(s.x + 14, -0.6, s.z - 16)));
  await t.sleep(1500);
  await t.shot('tmp-shots/starview-past.png');
  await t.click(...(await px(s.x, -0.6, s.z)));
  for (const v of [0.4, 0.55, 0.75, 0.97]) {
    await until(async () => (await t.ev(`__p.toy('zeester')`)).vis >= v, 40);
    await t.shot(`tmp-shots/starview-up-${v}.png`);
  }
  await until(async () => (await light()).mode === 'found', 20);
  console.log('found', await t.ev('__p.gear().star'), 'lamp from base', await t.ev(`(v => +(v.phi - v.base).toFixed(2))(__p.toy('vuurtoren'))`), 'sister', (await light()).sister);
  for (const a of (process.env.PART === 'strip' ? [] : [3, 6, 9, 13, 21])) {
    await until(async () => (await light()).t >= a || (await light()).mode !== 'found');
    await t.shot(`tmp-shots/starview-found-${a}.png`);
  }
}
