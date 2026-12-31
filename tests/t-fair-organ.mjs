// The bear with his barrel organ beside the maypole (fair-organ.js). ONLY=place: how the maypole's lawn looks from where she can stand.
// ONLY=play: the tune, the sudden stops, the tumble, and away with a tap
import { film } from './film.mjs';
const W = 750, H = 313, O = [155.05, 53.53];
export default async t => {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const only = (process.env.ONLY || 'place,play').split(','),
    js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`)),
    shot = n => t.shot(`tmp-shots/organ-${n}.png`),
    stand = async (x, z) => {
      await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`);
      // (the camera has to be there before a tap is aimed)
      await t.sleep(4200);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${only.includes('sound') ? '&music' : ''}`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info)').catch(() => false)); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.story('The fair: the star is hers, the sea is open')`);
  await t.sleep(3000);
  await t.ev(`document.getElementById('devbar') && (document.getElementById('devbar').style.display = 'none')`);
  if (only.includes('place'))
    for (const [n, x, z] of [['way', -20, 17], ['bridge', -15.6, 17], ['pole', -18.6, 21.4], ['east', -16.4, 24.4], ['west', -21, 25]]) {
      await stand(x, z);
      await shot(n);
    }
  if (only.includes('play')) {
    const st = () => js(`__p.toy('orgelbeer')`),
      tap = async () => {
        const [x, y] = await js(`__p.screenOf(${O[0] - 26.9}, 0.7, ${O[1] + 14.9})`);
        await t.click(x, y);
      },
      see = async n => {
        await shot(n);
        console.log(n, JSON.stringify(await st()));
      };
    await stand(-25, 17);
    await see('1-rest');
    await tap();
    await t.sleep(5000);
    await see('2-dance');
    for (const k of [1, 2, 3]) {
      await tap();
      await t.sleep(900);
      await see(`3-still-${k}`);
      if (k === 3) {
        await t.sleep(1500);
        await see('4-sits');
      }
      await t.sleep(3500);
      await see(`5-on-${k}`);
    }
    await t.click(60, 290);
    await t.sleep(2500);
    await see('6-left');
  }
  // two strips: a turn of the wheel and the first sudden stop; and the third, with the tumble
  if (only.includes('strip')) {
    await stand(-25, 17);
    const [a, b] = await js(`__p.screenOf(${O[0] - 26.9}, 0.7, ${O[1] + 14.9})`);
    await t.click(a, b);
    await t.sleep(5500);
    const at = async () => js(`__p.screenOf(${O[0] - 26.9}, 0.7, ${O[1] + 14.9})`),
      [c, d] = await at(),
      crop = [c - 170, Math.max(0, d - 80), 260, 150];
    let reel = await film(t, { every: 0.13, n: 20, crop, cols: 5, scale: 1.4 });
    await t.sleep(1300);
    await t.click(c, d);
    await reel.save('tmp-shots/organ-strip-1.jpg');
    for (let i = 0; i < 3; i++) {
      await t.click(c, d);
      await t.sleep(500);
    }
    // (now it plays or stands still: until he plays after his second stop)
    for (let i = 0; i < 40; i++) {
      const q = await js(`__p.toy('orgelbeer')`);
      if (q.mode === 'play' && q.stops % 3 === 2) break;
      if (q.mode === 'play') await t.click(c, d);
      await t.sleep(400);
    }
    reel = await film(t, { every: 0.2, n: 25, crop, cols: 5, scale: 1.4 });
    await t.click(c, d);
    await reel.save('tmp-shots/organ-strip-2.jpg');
  }
  // before the surprise all is blank: the bear, the organ and what moves on it
  if (only.includes('white')) {
    await t.ev(`__p.story('The fair: through the great doors, all white')`);
    await t.sleep(3000);
    await stand(-25, 17);
    await shot('white');
    await t.click(...(await js(`__p.screenOf(${O[0] - 26.9}, 0.7, ${O[1] + 14.9})`)));
    await t.sleep(4500);
    await shot('white-dance');
  }
  // the waltz of three (fair-waltz.js), all of it, as whoever is the player (WHO=2: the other sister): a strip of each part, and how far the hands that hold each
  // other are ever apart, in the world
  if (only.includes('waltz')) {
    const two = process.env.WHO === '2' ? '-2' : '';
    if (two) await t.ev(`document.getElementById('who').click()`);
    await stand(-25, 17);
    console.log('she is', JSON.stringify((await js('__p.info()')).who ?? ''));
    await t.click(...(await js(`__p.screenOf(${O[0] - 26.9}, 0.7, ${O[1] + 14.9})`)));
    await t.ev(`window.__gaps = {}; window.__lost = 0; setInterval(() => { const q = __p.toy('orgelbeer'); if (q.mode !== 'play') return; const k = q.who.replace(/~/g, '');
      for (const g of q.gaps) window.__gaps[k] = Math.max(window.__gaps[k] || 0, g); }, 30)`);
    for (let i = 0; i < 40 && (await js(`__p.toy('orgelbeer')`)).mode !== 'play'; i++) await t.sleep(150);
    // (FROM: from that bar on, EVERY so many seconds: close up)
    for (let i = 0; i < 300 && (await js(`__p.toy('orgelbeer')`)).bars < +(process.env.FROM || 0); i++) await t.sleep(60);
    // (the camera has come to rest by now)
    await t.sleep(process.env.FROM ? 0 : 1500);
    const [c, d] = await js(`__p.screenOf(${O[0] - 25}, 0.6, ${O[1] + 16.9})`);
    const reel = await film(t, { every: process.env.EVERY ? +process.env.EVERY : 0.8, n: process.env.EVERY ? 48 : 72, crop: [c - 150, Math.max(0, d - 95), 300, 165], cols: 6, scale: process.env.EVERY ? 1.1 : 1, info: `(q => q.bars.toFixed(1))(__p.toy('orgelbeer'))` });
    await reel.save(`tmp-shots/organ-waltz${two}${process.env.FROM || ''}.jpg`);
    console.log('gaps', JSON.stringify(await js('window.__gaps')));
  }
  // with the recording, unheard but running (SPEED=1): the dance keeps to its clock, and goes on from where he stopped
  if (only.includes('sound')) {
    const say = async n => {
      const q = await js(`__p.toy('orgelbeer')`);
      console.log(n, JSON.stringify({ mode: q.mode, at: q.at, heard: q.heard, frame: q.frame, bars: q.bars }), JSON.stringify((await js('__music()')).solo));
    };
    await stand(-25, 17);
    const spot = await js(`__p.screenOf(${O[0] - 26.9}, 0.7, ${O[1] + 14.9})`);
    await t.click(...spot);
    for (let i = 0; i < 6; i++) {
      await t.sleep(1200);
      await say('plays');
    }
    await t.click(...spot);
    await t.sleep(700);
    await say('stopped');
    await t.sleep(900);
    await t.click(...spot);
    for (let i = 0; i < 4; i++) {
      await t.sleep(500);
      await say('on');
    }
    await t.click(60, 290);
    await t.sleep(900);
    await say('left');
  }
  if (only.includes('leave')) {
    await stand(-25, 17);
    const [x, y] = await js(`__p.screenOf(${O[0] - 26.9}, 0.7, ${O[1] + 14.9})`);
    await t.click(x, y);
    await t.sleep(5000);
    console.log('before', JSON.stringify(await js(`__p.toy('orgelbeer')`)));
    const [a, b] = [60, 290];
    console.log('tap at', a, b);
    await t.click(a, b);
    await t.sleep(2500);
    console.log('left', JSON.stringify(await js(`__p.toy('orgelbeer')`)), JSON.stringify((await js('__p.info()')).girl));
    await shot('left');
    // (the tune to its end by itself: he lifts his hat, and she is free)
    await stand(-25, 17);
    await t.click(...(await js(`__p.screenOf(${O[0] - 26.9}, 0.7, ${O[1] + 14.9})`)));
    for (let i = 0; i < 130; i++) {
      await t.sleep(400);
      const q = await js(`__p.toy('orgelbeer')`);
      if (q.mode === 'bows') break;
    }
    await t.sleep(500);
    await shot('bows');
    await t.sleep(3000);
    console.log('over', JSON.stringify(await js(`__p.toy('orgelbeer')`)), (await js('__p.info()')).playing);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
};
