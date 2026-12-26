// Jumping bales of straw (strawjump.js), with nothing but a finger: every pile picture by picture (tmp-shots/straw-<who>-<pile>.jpg),
// how long each go takes, and whether a girl's card ever goes to and fro from one frame to the next (a flicker no strip of pictures shows).
//   ONLY=round|taps|again (default all three) WHO=anna|fenna PILES=0,1,2,3 (which are filmed) CLIP=1 (the round as a film) node cdp.mjs tests/t-wei-strawjump.mjs
import { film } from './film.mjs';
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    V = `__p.toy('strosprong')`,
    st = () => t.ev(V),
    who = process.env.WHO || 'anna',
    only = (process.env.ONLY || 'round,taps,again').split(','),
    filmed = (process.env.PILES || '0,1,2,3').split(',').map(Number),
    until = async (js, s) => {
      for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(40)) if ((await t.ev(js)) === true) return true;
      return false;
    },
    finger = (type, x = 0, y = 0) => t.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }),
    tap = async (x, y) => (await finger('touchStart', x, y), await t.sleep(30), await finger('touchEnd'));
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=wei${who === 'fenna' ? '&who=fenna' : ''}`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(800);
  const [x, z] = await t.ev(`__p.places('wei').straw`);
  await t.ev(`__p.placeAt(${x}, ${z})`);
  await t.sleep(2500);
  await t.shot(`tmp-shots/straw-look.png`);
  // every frame: where the middle of each girl's card is drawn
  await t.ev(`{
    window.__cards = [];
    window.__gap = 0;
    let last = performance.now();
    const look = () => {
      __gap = Math.max(__gap, performance.now() - last);
      last = performance.now();
      const s = ${V};
      __cards.push(['she', s.mode, ...s.cards[0]], ['her', s.sister.mode, ...s.cards[1]]);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }`);
  const flicker = async () => {
    const all = await t.ev('__cards.splice(0)'),
      bad = {};
    for (const n of ['she', 'her']) {
      const q = all.filter(c => c[0] === n);
      // (one turn is the top of a jump, or where she sets off the other way: to and fro is two of them close together)
      for (const k of [3, 4])
        for (let i = 2, last = -99; i < q.length; i++) {
          const [a, b, c] = [q[i - 2], q[i - 1], q[i]],
            u = b[k] - a[k],
            v = c[k] - b[k];
          if (u * v >= 0 || Math.min(Math.abs(u), Math.abs(v)) < 0.02) continue;
          const name = [n, b[1], b[2]].join(' ');
          if (i - last < 9 && (bad[name] = (bad[name] || 0) + 1) === 2)
            console.log(`  ${name}, ${'xy'[k - 3]}: ` + q.slice(Math.max(0, i - 12), i + 5).map(c => `${c[1]}/${c[2]} ${c[k].toFixed(3)} (feet ${c[5].toFixed(3)})`).join(', '));
          last = i;
        }
    }
    // (a dip in the knees goes down and up as well, once)
    for (const k in bad) if (bad[k] < 2) delete bad[k];
    return [all.length, bad];
  };
  const strip = async n =>
    film(t, { every: +process.env.EVERY || 0.12, n: 40, crop: [175, 40, 400, 230], cols: 8, scale: +process.env.SCALE || 0.6, info: `(b => b.mode + ' ' + b.t + '|' + b.sister.mode)(${V})` });
  if (only.includes('round')) {
    // CLIP=1: the whole round as it is seen, at normal speed (tests/tmp/straw.webm). How calm it is shows only there, not in a strip
    if (process.env.CLIP)
      await t.ev(`{
        const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0],
          m = new MediaRecorder(c.captureStream(30), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 4e6 }), bits = [];
        m.ondataavailable = e => bits.push(e.data);
        window.__clip = () => new Promise(done => {
          m.onstop = () => { const f = new FileReader(); f.onload = () => done(f.result.split(',')[1]); f.readAsDataURL(new Blob(bits)); };
          m.stop();
        });
        m.start();
      }`);
    const [w0, c0] = await t.ev('[performance.now() / 1000, __p.clock()]');
    await t.ev(`__p.tap('strosprong')`);
    for (const n of [0, 1, 2, 3]) {
      ok((await st()).stage === n, 'pile ' + n);
      if (n) await tap(375, 175);
      const reel = filmed.includes(n) ? await strip(n) : null;
      ok(await until(`${V}.done[${n}] === 1`, 9), 'over it');
      if (process.env.STILL) await t.shot(`tmp-shots/straw-still${n}.png`);
      if (reel) await reel.save(`tmp-shots/straw-${who}-${n}.jpg`);
      ok(await until(`${V}.mode !== 'heen' && ${V}.settled && ${V}.stage === ${(n + 1) % 4}`, 6), 'and the next pile is there');
      const s = await st();
      console.log(`go ${n}: ${s.last} s until she stands at the start again; hay in its heap ${s.heap}; sister ${JSON.stringify(s.sister)}`);
    }
    ok(await until(`!${V}.mode`, 8), 'left alone she is free');
    const [w1, c1] = await t.ev('[performance.now() / 1000, __p.clock()]');
    console.log(`the game's clock ran ${(c1 - c0).toFixed(1)} s in ${(w1 - w0).toFixed(1)} s, longest time without a picture ${Math.round(await t.ev('__gap'))} ms`);
    if (process.env.CLIP) {
      const fs = await import('node:fs');
      fs.mkdirSync('tests/tmp', { recursive: true });
      fs.writeFileSync('tests/tmp/straw.webm', Buffer.from(await t.ev('__clip()'), 'base64'));
    }
    const [frames, bad] = await flicker();
    ok(frames > 100 && !Object.keys(bad).length, `no card goes to and fro (${frames} looked at) ${JSON.stringify(bad)}`);
  }
  if (only.includes('taps')) {
    // like a four-year-old: ten taps in a row
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(1200);
    await t.ev(`__p.tap('strosprong')`);
    const was = (await st()).done.reduce((a, b) => a + b),
      c0 = await t.ev('__p.clock()');
    for (const end = Date.now() + 40000; Date.now() < end && (await st()).done.reduce((a, b) => a + b) < was + 4; await t.sleep(230)) await tap(375, 175);
    ok((await st()).done.reduce((a, b) => a + b) >= was + 4, `tapping on and on: four goes in ${((await t.ev('__p.clock()')) - c0).toFixed(1)} s`);
    // her own card is as good a place to tap as the pile, and so is the hay
    await until(`${V}.mode === 'klaar' && ${V}.settled`, 8);
    const n = (await st()).done.reduce((a, b) => a + b);
    await tap(465, 185);
    ok(await until(`${V}.done.reduce((a, b) => a + b) > ${n}`, 8), 'a tap on the hay: over it');
    await until(`${V}.mode === 'klaar' && ${V}.settled`, 8);
    await tap(375, 175);
    // her sister is as good a place as the pile: at the start, and up in the air
    const goes = () => t.ev(`${V}.done.reduce((a, b) => a + b)`);
    for (const [what, when] of [
      ['at the start', `${V}.mode === 'klaar' && ${V}.settled && ${V}.sister.mode === 'klaar'`],
      ['in the air', `['hup', 'bok', 'salto'].includes(${V}.sister.mode)`]
    ]) {
      if (what === 'in the air') await tap(375, 175);
      await until(when, 8);
      const n = await goes(),
        [px, py] = (await st()).cards[1].slice(5);
      await tap(px, py);
      ok(await until(`${V}.done.reduce((a, b) => a + b) > ${n} + ${what === 'in the air' ? 1 : 0}`, 12), `a tap on her sister ${what} (${px}, ${py}): a go`);
      await until(`${V}.mode === 'klaar' && ${V}.settled && ${V}.sister.mode === 'klaar'`, 8);
    }
    await tap(375, 175);
    // and off, in the middle of it
    await until(`['hup', 'bok', 'buik', 'op1'].includes(${V}.mode)`, 6);
    const mid = await st();
    await tap(150, 270);
    ok(await until(`!${V}.mode`, 7), 'a tap on the lawn in the middle of a go: she lands and goes there');
    await t.sleep(2500);
    const { cards, at: a } = await st(),
      g = [cards[0][3], cards[0][4], cards[0][0]];
    ok(Math.hypot(g[0] - a[0], g[1] - a[1]) > 2.3 && !g[2], 'she is there ' + JSON.stringify([mid.mode, mid.at, g]));
    // from the far side, behind the hay: round it she goes, and over
    await t.ev(`__p.placeAt(${x} + 5.2, ${z} - 1.4)`);
    await t.sleep(900);
    const m = (await st()).done.reduce((a, b) => a + b);
    await t.ev(`__p.tap('strosprong')`);
    ok(await until(`${V}.done.reduce((a, b) => a + b) > ${m}`, 12), 'from the far side: round it, and over');
    const [frames, bad] = await flicker();
    ok(!Object.keys(bad).length, `no card goes to and fro (${frames}) ${JSON.stringify(bad)}`);
    await t.shot(`tmp-shots/straw-after.png`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
  if (only.includes('again')) {
    // left alone until she is free (the picture slides back to her), and then the pile again: it goes on as before
    await t.ev(`__p.tap('strosprong')`);
    ok(await until(`${V}.mode === 'klaar'`, 8), 'one go');
    ok(await until(`!${V}.mode`, 8), 'left alone she is free');
    await t.sleep(2500);
    await t.shot(`tmp-shots/straw-again.png`);
    const n = await t.ev(`${V}.done.reduce((a, b) => a + b)`);
    await tap(483, 195);
    ok(await until(`${V}.done.reduce((a, b) => a + b) > ${n}`, 8), 'the pile tapped again: over it');
  }
}
