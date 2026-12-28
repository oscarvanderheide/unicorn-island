// As small as the gnomes (gnomesize.js) and what they do then (gnomeplay.js). Real taps.
// PART=shrink|fire|dance|plank|ride|grow (all, in a row). STRIP=1: each move of the dance as a strip. EGG=1: before the unicorn has hatched. AT=dx,dz: where she stands, from the yard's middle
// pictures: tmp-shots/tiny-*.png (EGG: tinyegg-*.png)
import { film } from './film.mjs';
export default async function (t) {
  const T = "__p.toy('kabouterklein')",
    st = () => t.ev(T),
    parts = (process.env.PART || 'shrink,fire,dance,plank,ride,grow').split(','),
    ok = (yes, what) => console.log(yes ? 'ok  ' : 'FAIL', what),
    until = async (what, s) => {
      for (let i = 0; i < s * 20; i++) {
        if (await t.ev(what)) return true;
        await t.sleep(50);
      }
      return false;
    },
    shot = n => t.shot(`tmp-shots/${process.env.EGG ? 'tinyegg' : 'tiny'}-${n}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/${process.env.EGG ? '?test' : '?set=bos'}`);
  await until(`!!window.__p && !!${T}`, 60);
  await t.sleep(600);
  if (process.env.EGG) {
    // (a jump in the story book loads the page anew)
    await t.ev("window.__old = 1; __p.story('The witch met: nothing found yet')");
    await until(`!window.__old && !!window.__p && !!${T}`, 60);
    await t.sleep(900);
    await until('!__p.info().playing', 20);
  }
  await t.ev('__p.gear({ potion: true, metWitch: true })');
  if (!process.env.EGG) await t.ev('__p.hatched()');
  const { mid, doors } = await st(),
    [dx, dz] = (process.env.AT || '-1.9,0.7').split(',').map(Number);
  await t.ev(`__p.placeAt(${mid[0] + dx}, ${mid[1] + dz})`);
  ok(await until(`${T}.asked && !!document.querySelector('.drank.roep')`, 5), 'the button blinks in the yard');
  await t.sleep(1500);
  // (one tap, and a rough one: at the edge of the bottle)
  const r = await t.ev("(b => [b.left + b.width * 0.5, b.top + b.height * 0.5, b.width, b.height])(document.querySelector('.drank').getBoundingClientRect())");
  console.log('the button', JSON.stringify(r));
  if (parts.includes('shrink')) await t.ev('__p.speed?.(1)');
  // (how long the game itself takes to answer, whatever the machine is doing: from the finger coming up to the first frame of it)
  await t.ev(`window.__tap = null; addEventListener('pointerup', () => { const a = performance.now(); let n = 0; (function f() { n++; if (${T}.mode !== 'big') window.__tap = [Math.round(performance.now() - a), n]; else requestAnimationFrame(f); })(); }, { once: true, capture: true })`);
  await t.click(r[0] + r[2] * 0.4, r[1] + r[3] * 0.4);
  ok(await until('!!window.__tap', 4), 'one tap and it begins: [ms, frames] ' + JSON.stringify(await t.ev('window.__tap')));
  if (parts.includes('shrink')) {
    const reel = await film(t, { every: 0.3, n: 16, crop: [150, 20, 450, 290], cols: 4, info: `${T}.k.toFixed(2) + ' ' + ${T}.kp.toFixed(2) + ' ' + ${T}.kz.toFixed(2)` });
    await reel.save('tmp-shots/tiny-film.jpg');
  }
  ok(await until(`${T}.mode === 'small' && ${T}.line.length === 2`, 20), 'all small: ' + JSON.stringify((await st()).line));
  await t.sleep(600);
  await shot('1-small');
  const tap = async (x, y, z) => {
    const [a, b] = await t.ev(`__p.point(${x}, ${y}, ${z})`);
    await t.click(a, b);
  };
  const door = i => tap(doors[i][0], 0.12, doors[i][1]);
  if (parts.includes('fire')) {
    await door(2);
    ok(await until(`${T}.play.ph === 'twigs'`, 6), 'the blue door: twigs');
    await t.sleep(700);
    await shot('f1');
    ok(await until(`${T}.play.ph === 'light'`, 12), 'four on the pile');
    await t.sleep(300);
    await shot('f2');
    ok(await until(`${T}.play.ph === 'lit'`, 9), 'it burns');
    await t.sleep(150);
    await shot('f3');
    await until(`${T}.play.ph === 'burn'`, 9);
    await t.sleep(1600);
    await shot('f4-sit');
    for (const n of (process.env.SHAPES || '0,1').split(',').map(Number)) {
      await tap(...(await st()).play.hearth);
      ok(await until(`${T}.play.draws && ${T}.play.fed === ${n + 1} && ${T}.play.drawT > 1.4`, 12), 'the sparks draw ' + (await st()).play.draws);
      await shot('f5-' + n);
    }
  }
  if (parts.includes('dance')) {
    await door(1);
    ok(await until(`${T}.play.ph === 'dance'`, 12), 'the yellow door: they dance');
    for (const who of (process.env.WHO || '1,0,zij,pal').split(',')) {
      await until(`!${T}.play.move`, 12);
      const q = (await st()).play.pads.find(p => String(p[0]) === who);
      if (!q) {
        ok(false, 'nobody to tap: ' + who);
        continue;
      }
      for (let n = +process.env.TIMES || 1; n; n--) {
        await tap(...q.slice(1));
        await t.sleep(60);
      }
      ok(await until(`String(${T}.play.move?.who) === '${who}' && ${T}.play.move.all`, 9), who + ' shows it, and all do it: ' + JSON.stringify((await st()).play.move));
      if (process.env.STRIP) {
        const reel = await film(t, { every: 0.1, n: 12, crop: [230, 60, 380, 170], cols: 3 });
        await reel.save(`tmp-shots/dance-${who}.jpg`);
      } else {
        await t.sleep(130);
        await shot('d-' + who);
      }
    }
  }
  if (parts.includes('plank')) {
    await door(0);
    ok(await until(`${T}.play.ph === 'ready' && ${T}.play.stands`, 14), 'the red door: she stands on the plank');
    for (const [n, who] of (process.env.WHO || '3,2,1,0,pal').split(',').entries()) {
      // (the smallest goes by himself, to show it)
      if (n || who !== '3') {
        await until(`!${T}.play.act`, 14);
        const q = (await st()).play.pads.find(p => String(p[0]) === who);
        await tap(...q.slice(1));
      }
      ok(await until(`String(${T}.play.act?.who) === '${who}' && ${T}.play.act.ph === 'leap'`, 8), who + ' jumps');
      if (process.env.STRIP && process.env.STRIP.split(',').includes(who)) {
        const reel = await film(t, { every: who === 'pal' ? 0.32 : 0.2, n: 21, crop: [200, 0, 500, 260], cols: 3, info: `${T}.play.act?.ph` });
        await reel.save(`tmp-shots/plank-${who}.jpg`);
      } else {
        await until(`${T}.play.act?.ph === 'fly'`, 8);
        await t.sleep(150);
        await shot('p-' + who);
      }
    }
    await until(`!${T}.play.act`, 14);
  }
  if (parts.includes('ride')) {
    await tap(doors[3][0], 0.12, doors[3][1]);
    ok(await until(`${T}.play.rides`, 14), 'the pink door: she is on the ladybird');
    await t.sleep(400);
    await shot('r-on');
    for (const who of [3, 0, 1, 2]) {
      await until(`${T}.play.pads.some(p => p[0] === ${who})`, 9);
      const q = (await st()).play.pads.find(p => p[0] === who);
      if (q) await tap(...q.slice(1));
      ok(await until(`${T}.play.string.includes(${who})`, 9), who + ' hangs on');
      await t.sleep(120);
      await shot('r-' + who);
    }
    ok(await until(`${T}.play.air?.ph === 'round'`, 9), 'off they go');
    if (process.env.STRIP) {
      const reel = await film(t, { every: 0.4, n: 24, crop: [100, 0, 600, 290], cols: 3, info: `(${T}.play.air?.went || 0).toFixed(1)` });
      await reel.save('tmp-shots/ride.jpg');
    }
    if (!process.env.STRIP) {
      await until(`${T}.play.air.went > 0.6`, 5);
      await t.click(300, 200);
      ok(await until(`${T}.play.air?.done > 0`, 9), 'a tap: a loop');
      await t.sleep(150);
      await shot('r-loop');
      await t.sleep(250);
      await shot('r-air');
    }
    ok(await until(`!${T}.play.air`, 20), 'down again');
  }
  if (parts.includes('grow')) {
    await t.ev(`__p.walkTo(${mid[0] - 2.2}, ${mid[1] + 3})`);
    ok(await until(`${T}.mode === 'grow' && ${T}.k > 0.7`, 12), 'out of the yard: growing');
    await shot('g1');
    ok(await until(`${T}.mode === 'big'`, 5), 'big again');
    await t.sleep(900);
    await shot('g2');
  }
  console.log(JSON.stringify(await st()), 'errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
