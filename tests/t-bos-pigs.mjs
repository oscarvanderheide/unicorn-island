// The boars dig up the red mushroom (game/pigdig.js), as she plays it: the witch met, a tap on a boar, to the end.
// Judge it at its own speed: SPEED=1 node cdp.mjs tests/t-bos-pigs.mjs   (WHO=fenna: her sister plays; FROM=left: she comes from the shop's side; OFF=1: she walks off meanwhile)
// -> tmp-shots/pigs-all.jpg, a strip of a picture every EVERY (.1) seconds, and tests/tmp/film-pigs.webm (film-sheet.sh pigs)
import fs from 'node:fs';
import { film } from './film.mjs';
const EVERY = +(process.env.EVERY || 0.1), // (.07 to look at every drawing)
  SECS = +(process.env.SECS || 22),
  FROM_T = +(process.env.START || 0), // (the strip begins at this moment of the digging)
  CROP = JSON.parse(process.env.CROP || '[410, 215, 200, 90]'),
  SCALE = +(process.env.SCALE || 2),
  COLS = +(process.env.COLS || 5);
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    toy = () => js(`__p.toy('rodepaddenstoel')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test${process.env.WHO ? '&who=' + process.env.WHO : ''}`);
  await t.sleep(2000);
  await t.ev(`__p.story('The witch met: nothing found yet')`);
  await t.sleep(2500);
  const p = await js(`__p.posOf('zwijn')`),
    side = process.env.FROM === 'left' ? -3.4 : 2.0;
  await t.ev(`__p.placeAt(${p[0] + side}, ${p[1] + (process.env.FROM === 'left' ? 1.1 : 0.4)})`);
  await t.sleep(2500);
  await t.shot('tmp-shots/pigs-0.png');
  await t.ev(`(() => {
    const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const r = (window.__rec = new MediaRecorder(c.captureStream(25), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 2500000 }));
    window.__bits = []; r.ondataavailable = e => __bits.push(e.data); r.start(500);
  })()`);
  await t.ev(`__p.tap('zwijn')`);
  for (let i = 0; i < 100 && !((await toy()).t >= FROM_T); i++) await t.sleep(50);
  const reel = await film(t, {
    every: EVERY,
    n: Math.round(SECS / EVERY),
    cols: COLS,
    scale: SCALE,
    crop: CROP,
    info: `__p.toy('rodepaddenstoel').t`
  });
  if (process.env.OFF) {
    // (she walks off in the middle of it: they dig on, and the mushroom lies there till she taps it)
    await t.sleep(5000);
    await t.ev(`__p.walkTo(${p[0] - 5}, ${p[1] + 1.6})`);
  }
  let was = -1; // (an error in the game holds the clock: no use waiting for the strip)
  for (let i = 0; i < 60 && !(await t.ev('window.__reel.done')); i++) {
    const c = await js('__p.clock()');
    if (c === was) return console.log('FAIL the game stands still at', JSON.stringify(await toy()));
    was = c;
    await t.sleep(700);
  }
  await reel.save('tmp-shots/pigs-all.jpg');
  console.log('toy', JSON.stringify(await toy()), 'playing', (await js('__p.info()')).playing, 'boars', JSON.stringify(await js(`['zwijn', 'zwijn1', 'zwijn2'].map(n => __p.posOf(n))`)), 'before', JSON.stringify(p));
  const b64 = await t.ev(`new Promise(done => {
    __rec.onstop = () => { const f = new FileReader(); f.onload = () => done(f.result.split(',')[1]); f.readAsDataURL(new Blob(__bits)); };
    __rec.stop();
  })`);
  fs.mkdirSync('tests/tmp', { recursive: true });
  fs.writeFileSync('tests/tmp/film-pigs.webm', Buffer.from(b64, 'base64'));
  await t.shot('tmp-shots/pigs-end.png');
  if (process.env.OFF) {
    await t.ev(`__p.tap('paddenstoel')`);
    for (let i = 0; i < 40 && !(await toy()).dug; i++) await t.sleep(300);
    console.log((await toy()).dug ? 'ok   she came back for it, and it is hers' : 'FAIL a tap on the mushroom does not give it', JSON.stringify(await toy()));
  }
}
