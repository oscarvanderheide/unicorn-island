// The paddle board in the lagoon (supboard.js), by real taps. ONLY=ride (climbing on and paddling there and back, as strips),
// fall (two taps on her), land (a tap on the sand), near (her hands and feet, close up), seals (they leap past her), round (steered at the tower, the rock and the floats: how near its hull comes)
//   ONLY=clip SPEED=1: both sisters, getting on, lying still, paddling there and back and getting off: every picture the game draws, close up
//   (tmp-shots/sup-frames-<who>-<part>.jpg), and a clip (tests/tmp/sup-<who>.webm)
//   WHO=fenna  the other sister;  NOUNI=1  before the egg has hatched
import { film } from './film.mjs';
export default async function (t) {
  const O = [63.65, 33.53],
    WHO = process.env.WHO || 'anna',
    only = (process.env.ONLY || 'ride,fall,land,round').split(','),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    sup = () => t.ev(`__p.toy('sup')`),
    until = async (e, secs = 12) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(200);
      }
      return false;
    },
    tapAt = async (x, z, y = -0.6) => t.click(...(await t.ev(`__p.point(${x + O[0]}, ${y}, ${z + O[1]})`)));
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const open = async (who = WHO) => {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand&who=${who}`);
    await until('!!window.__p', 40);
    await t.sleep(1500);
    if (!process.env.NOUNI) await t.ev('__p.hatched()');
    await t.ev(`__p.watch('excuse', 3); __p.placeAt(${-4.6 + O[0]}, ${7.2 + O[1]})`);
    await t.sleep(2500);
  };
  const crop = [135, 0, 480, 313],
    info = `(s => s.mode + ' ' + s.drawing + ' ' + s.tilt.toFixed(2))(__p.toy('sup'))`;
  if (only.includes('clip')) {
    for (const w of ['anna', 'fenna']) {
      await open(w);
      await clip(t, w, { until, ok, O });
    }
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
    return;
  }
  const who = WHO;
  await open();
  if (only.includes('ride')) {
    await t.shot(`tmp-shots/sup-0-${who}.png`);
    const f1 = await film(t, { every: 0.2, n: 20, cols: 4, crop, scale: 0.75, info });
    await tapAt(-4.4, 9.3, -0.5);
    ok(await until(`__p.toy('sup').mode === 'ride'`), 'a tap on the board: she climbs on');
    await f1.save(`tmp-shots/sup-on-${who}.jpg`);
    await t.sleep(1500);
    const a = (await sup()).at;
    const f2 = await film(t, { every: 0.115, n: 24, cols: 4, crop, scale: 0.75, info });
    await tapAt(0.6, 11.2);
    await t.sleep(900);
    await t.shot(`tmp-shots/sup-1-${who}.png`);
    await f2.save(`tmp-shots/sup-right-${who}.jpg`);
    await t.sleep(2500);
    const b = (await sup()).at;
    ok(b[0] - a[0] > 2.5, `a tap on the water: she paddles there (${(b[0] - a[0]).toFixed(1)}, ${(b[1] - a[1]).toFixed(1)})`);
    await t.shot(`tmp-shots/sup-2-${who}.png`);
    const f3 = await film(t, { every: 0.23, n: 20, cols: 4, crop, scale: 0.75, info });
    await tapAt(b[0] - O[0] - 4.2, b[1] - O[1] + 2);
    await f3.save(`tmp-shots/sup-left-${who}.jpg`);
    await t.shot(`tmp-shots/sup-3-${who}.png`);
  } else {
    await t.ev(`__p.tap('sup')`);
    ok(await until(`__p.toy('sup').mode === 'ride'`), 'on the board');
    await t.sleep(1200);
  }
  const near = [255, 75, 240, 150];
  if (only.includes('near')) {
    // her hands and the paddle from close by, a whole pull and more: to the right, and away from us to the left
    for (const [dx, dz, way] of [[5, 1.5, 'right'], [-5, -1, 'left']]) {
      const [x, z] = (await sup()).at;
      await t.ev(`__p.sail(${x + dx}, ${z + dz})`);
      await t.sleep(700);
      const f = await film(t, { every: 0.115, n: 20, cols: 5, crop: near, scale: 1.2, info });
      await t.sleep(1000);
      await f.save(`tmp-shots/sup-near-${way}-${who}.jpg`);
      await t.sleep(1500);
    }
  }
  if (only.includes('seals')) {
    await t.ev(`__p.sail(${1 + O[0]}, ${13.5 + O[1]})`);
    await t.sleep(2500);
    await t.ev(`__p.tap('zeehondje')`);
    ok(await until(`__p.toy('zeehondje').modes[0] === 'swim' || __p.toy('zeehondje').modes[0] === 'peek'`, 8), 'a tap on the seals from the board: they come');
    ok((await sup()).mode === 'ride', 'and she stays on it');
    const f = await film(t, { every: 0.16, n: 28, cols: 4, crop, scale: 0.75, info });
    await t.ev(`__p.tap('zeehondje')`);
    ok(await until(`__p.toy('zeehondje').leaps[0] > 0 && __p.toy('zeehondje').over[0]`, 6), 'tapped again: it leaps past her');
    await f.save(`tmp-shots/sup-seals-${who}.jpg`);
    ok((await sup()).mode === 'ride', 'its wave does not tip her off');
  }
  if (only.includes('round')) {
    let least = 9;
    for (const [x, z, name] of [[-8.6, 9.5, 'the tower'], [-13, 13, 'past it'], [-5, 19.5, 'the floats'], [11, 15.6, 'the rock'], [6, 16.2, 'the hoop'], [-2.6, 12.6, 'the duck']]) {
      await t.ev(`__p.sail(${x + O[0]}, ${z + O[1]})`);
      let low = 9;
      for (let i = 0; i < 70; i++) {
        low = Math.min(low, (await sup()).room);
        await t.sleep(200);
      }
      const s = await sup();
      least = Math.min(least, low);
      console.log(name, 'least room', low.toFixed(2), 'ends at', s.at.map((v, i) => +(v - O[i]).toFixed(1)).join(', '));
    }
    ok(least > 0.15, `its hull comes no nearer than ${least.toFixed(2)} to anything (from its middle line; 0.27 is its half width)`);
  }
  if (only.includes('fall')) {
    const f = await film(t, { every: 0.2, n: 24, cols: 4, crop, scale: 0.75, info });
    for (let i = 0; i < 2; i++) {
      const [x, y] = await t.ev(`__p.point(...__p.toy('sup').her)`);
      await t.click(x, y);
      await t.sleep(900);
    }
    ok(await until(`!__p.toy('sup').mode`, 6), 'tapped twice: over she goes');
    ok((await sup()).falls === 1, 'with a splash');
    await f.save(`tmp-shots/sup-fall-${who}.jpg`);
    await t.sleep(600);
    await t.shot(`tmp-shots/sup-4-${who}.png`);
    await t.ev(`__p.tap('sup')`);
    ok(await until(`__p.toy('sup').mode === 'ride'`), 'and on it again');
    await t.sleep(1200);
  }
  if (only.includes('land')) {
    const f = await film(t, { every: 0.35, n: 20, cols: 4, crop, scale: 0.75, info });
    const [x, z] = (await sup()).at;
    await t.ev(`__p.sail(${x + 1.5}, ${5.2 + O[1]})`);
    ok(await until(`!__p.toy('sup').mode`, 14), 'a tap on the sand: she steps off');
    await t.sleep(3000);
    const p = await t.ev(`(f => [f.x - ${O[0]}, f.z - ${O[1]}, f.swimming])(__p.dbg.girl())`);
    ok(p[1] < 6.6 && !p[2], `and walks on to it (${p})`);
    await f.save(`tmp-shots/sup-land-${who}.jpg`);
    await t.shot(`tmp-shots/sup-5-${who}.png`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}

/** getting on, lying still, paddling and getting off, at normal speed: a clip, and close-up sheets of every picture drawn */
async function clip(t, who, { until, ok, O }) {
  const fs = await import('node:fs');
  await t.ev(`{
    const cv = document.querySelector('canvas'), k = cv.width / innerWidth, W = 190, H = 130, COLS = 12, ROWS = 14,
      all = Object.assign(document.createElement('canvas'), { width: 960, height: 626 }), a = all.getContext('2d');
    const F = (window.__fr = { sheets: {}, part: null, n: 0 });
    F.go = part => {
      const c = Object.assign(document.createElement('canvas'), { width: W * COLS, height: H * ROWS });
      F.sheets[part] = c; F.g = c.getContext('2d'); F.n = 0; F.t0 = __p.clock(); F.last = -1; F.part = part;
    };
    F.step = () => {
      a.drawImage(cv, 135 * k, 0, 480 * k, 313 * k, 0, 0, 960, 626);
      const now = __p.clock(), s = __p.toy('sup');
      if (F.part && F.n < COLS * ROWS && now - F.last >= 0.02 && (F.part !== 'on' || s.mode)) {
        if (F.last < 0) F.t0 = now;
        F.last = now;
        const [x, y] = __p.screenOf(...s.her), w = 150, h = (w * H) / W, X = (F.n % COLS) * W, Y = Math.floor(F.n / COLS) * H;
        F.g.drawImage(cv, (x - w / 2) * k, (y - h * 0.62) * k, w * k, h * k, X, Y, W - 1, H - 1);
        F.g.fillStyle = '#000'; F.g.font = '11px sans-serif';
        F.g.fillText((now - F.t0).toFixed(2) + ' ' + s.mode + ' ' + s.drawing, X + 3, Y + 11);
        F.n++;
      }
      requestAnimationFrame(F.step);
    };
    requestAnimationFrame(F.step);
    const r = (window.__rec = new MediaRecorder(all.captureStream(30), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 4000000 }));
    window.__bits = []; r.ondataavailable = e => __bits.push(e.data); r.start(500);
  }`);
  const part = p => t.ev(`__fr.go('${p}')`),
    sail = async (dx, dz) => {
      const [x, z] = (await t.ev(`__p.toy('sup')`)).at;
      await t.ev(`__p.sail(${x + dx}, ${z + dz})`);
    };
  await part('on');
  await t.ev(`__p.tap('sup')`);
  ok(await until(`__p.toy('sup').mode === 'ride'`), who + ' on the board');
  await t.sleep(2600);
  await part('paddle');
  await sail(4.5, 1);
  await t.sleep(2600);
  await sail(-3.5, 0.6);
  await t.sleep(3000);
  await sail(1.5, 5.2 + O[1] - (await t.ev(`__p.toy('sup')`)).at[1]);
  ok(await until(`__p.toy('sup').at[1] < ${7.6 + O[1]} || !__p.toy('sup').mode`, 14), 'to the sand');
  await part('off');
  ok(await until(`!__p.toy('sup').mode`, 14), 'and off it');
  await t.sleep(1500);
  const b64 = await t.ev(`new Promise(done => {
    __rec.onstop = () => { const f = new FileReader(); f.onload = () => done(f.result.split(',')[1]); f.readAsDataURL(new Blob(__bits)); };
    __rec.stop();
  })`);
  fs.mkdirSync('tests/tmp', { recursive: true });
  fs.mkdirSync('tmp-shots', { recursive: true });
  fs.writeFileSync(`tests/tmp/sup-${who}.webm`, Buffer.from(b64, 'base64'));
  for (const p of ['on', 'paddle', 'off'])
    fs.writeFileSync(
      `tmp-shots/sup-frames-${who}-${p}.jpg`,
      Buffer.from((await t.ev(`__fr.sheets['${p}'].toDataURL('image/jpeg', 0.92)`)).split(',')[1], 'base64')
    );
  console.log(who, 'pictures in the last part', await t.ev('__fr.n'));
}
