// Grandma's runaway wool (game/runwool.js), as she plays it: the witch met, a tap on grandma, the thread followed with her own steps, a tap
// on the tied-up cat, and home behind it to the button.
// Judge the pace at its own speed: SPEED=1 PART=run (or back; still: one picture of it rolling off). WHO=fenna: her sister plays; SLOW=1: she lags behind on the way home;
// ROOF=1: the cat is on its first roof when it starts; OFF=1: she walks off as it begins, and leaves it be; SCALE, EVERY, COLS, CROP: the strips
// VIDEO=1 SPEED=1: the whole of it as a film, tests/tmp/film-wool.webm (then sh tests/tools/film-sheet.sh wool)
// -> tmp-shots/wool-run.jpg, wool-back.jpg (a picture every EVERY seconds), wool-start, -find, -end.png
import fs from 'node:fs';
import { film } from './film.mjs';
const E = process.env,
  EVERY = +(E.EVERY || 0.3),
  PART = E.PART || 'all',
  look = { crop: JSON.parse(E.CROP || '[0, 0, 750, 313]'), cols: +(E.COLS || 4), scale: +(E.SCALE || 0.6), info: `JSON.stringify(Object.values(__p.toy('wol')).slice(0, 3))` };
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    toy = () => js(`__p.toy('wol')`),
    ok = (is, what) => console.log(is ? 'ok  ' : 'FAIL', what),
    until = async (mode, secs) => {
      for (let i = 0; i < secs * 4; i++) {
        const q = await toy();
        if ([].concat(mode).includes(q.mode)) return true;
        await t.sleep(250);
      }
      console.log('FAIL waited for', mode, JSON.stringify(await toy()));
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${E.SERVE}/game/?test${E.WHO ? '&who=' + E.WHO : ''}`);
  await t.sleep(2000);
  await t.ev(`__p.story('The witch met: nothing found yet')`);
  await t.sleep(2500);
  const o = await js(`__p.posOf('oma')`),
    [ox, oz] = [o[0] - 9.75, o[1] - 2.37];
  await t.ev(`__p.placeAt(${o[0] - 1.6}, ${o[1] + 1.6})`);
  await t.sleep(3000);
  if (E.ROOF) {
    await t.ev(`__p.tap('dorpskat')`);
    await t.sleep(5000);
  }
  await t.shot('tmp-shots/wool-start.png');
  if (E.VIDEO) {
    await t.ev(`(() => {
      const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      const r = (window.__rec = new MediaRecorder(c.captureStream(30), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 5000000 }));
      window.__bits = []; r.ondataavailable = e => __bits.push(e.data); r.start(500);
    })()`);
    await t.sleep(700);
  }
  await t.ev(`__p.tap('oma')`);
  if (!(await until('show', 12))) return;
  if (E.OFF) await t.ev(`__p.walkTo(${ox + 14}, ${oz + 3})`);
  if (PART === 'still') {
    for (let i = 0; i < 400 && (await toy()).s < 3.2; i++) await t.sleep(40);
    return t.shot('tmp-shots/wool-still.png');
  }
  if (PART !== 'back' && !E.VIDEO) {
    const reel = await film(t, { ...look, every: EVERY, n: Math.round(+(E.SECS || 13) / EVERY) });
    await reel.save('tmp-shots/wool-run.jpg');
  }
  if (PART === 'run') return;
  // (in the film she sets off after it as soon as it is out of the picture)
  if (E.VIDEO) for (let i = 0; i < 200 && (await toy()).s < 19; i++) await t.sleep(80);
  else if (!(await until('tied', 25))) return;
  if (E.OFF) await t.sleep(5000);
  // (along the thread, by her own steps)
  for (const [x, z] of [[5, 3.4], [1, 2.4], [-3, 2.8], [-7.6, 1.6]]) {
    await t.ev(`__p.walkTo(${ox + x}, ${oz + z})`);
    for (let i = 0; i < 40; i++) {
      const g = await js(`__p.posOf('girl') || [__p.info().x, __p.info().z]`);
      if (Math.hypot(g[0] - ox - x, g[1] - oz - z) < 0.6) break;
      await t.sleep(250);
    }
    if (x === 1 && !E.VIDEO) await t.shot('tmp-shots/wool-way.png');
  }
  await t.sleep(800);
  if (!E.VIDEO) await t.shot('tmp-shots/wool-find.png');
  await t.ev(`__p.tap('dorpskat')`);
  if (!(await until('ring', 8))) return;
  const reel = E.VIDEO ? null : await film(t, { ...look, every: EVERY, n: Math.round(+(E.SECS || 22) / EVERY) });
  if (!(await until('haul', 8))) return;
  if (E.SLOW) await t.sleep(5000);
  await t.ev(`__p.walkTo(${ox + +(E.TO || 7.4)}, ${oz + 3.4})`);
  await until('sneeze', 30);
  await reel?.save('tmp-shots/wool-back.jpg');
  await until('rest', 20);
  await t.sleep(2500);
  if (E.VIDEO) {
    const b64 = await t.ev(`new Promise(done => {
      __rec.onstop = () => { const f = new FileReader(); f.onload = () => done(f.result.split(',')[1]); f.readAsDataURL(new Blob(__bits)); };
      __rec.stop();
    })`);
    fs.mkdirSync('tests/tmp', { recursive: true });
    fs.writeFileSync('tests/tmp/film-wool.webm', Buffer.from(b64, 'base64'));
  }
  ok((await js(`__p.gear().bits || []`)).includes('knoop'), 'the button is hers');
  console.log('at the end', JSON.stringify(await toy()), 'cat', JSON.stringify(await js(`__p.toy('dorpskat')`)));
  await t.shot('tmp-shots/wool-end.png');
}
