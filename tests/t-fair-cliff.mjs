// By boat to the castle (docs/islands/regenboog-fair-plan.md): rowed, tapped and watched, a picture at every beat.
//   SPEED=3 ONLY=row,try,whale node cdp.mjs tests/t-fair-cliff.mjs
const W = 750,
  H = 313;
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/cliff-${n}.png`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  const open = async name => {
      await t.ev(`__p.story(${JSON.stringify(name)})`);
      await t.sleep(2500);
      await ready();
      await t.sleep(2000);
    },
    cliff = async () => (await js(`__p.toy('voyage')`)).cliff,
    boat = async () => (await js(`__p.toy('boot')`)).boat,
    // wait for this beat, so many seconds in, and take its picture
    beat = async (ph, p, name, secs = 40) => {
      for (let i = 0; i < secs * 8; i++) {
        const c = await cliff();
        if (c.ph === ph && c.p >= p) {
          // (nearly still for the picture, which takes a while)
          await t.ev('__p.speed(0.1)');
          await shot(name);
          await t.ev('__p.speed(3)');
          return c;
        }
        if (c.aboard || !c.wanted) break;
        await t.sleep(80);
      }
      console.log('FAIL never came to', ph, p, JSON.stringify(await cliff()));
    },
    tap = (x = 375, y = 160) => t.click(x, y);
  const PART = (process.env.ONLY || 'row,try,whale,after').split(',');
  // rowed from the fair's jetty by taps towards the castle
  if (PART.includes('row')) {
    await open('The fair: the star is hers, the sea is open');
    await t.ev(`__p.story`);
    await open('By boat to the castle: on the way');
    const [x0, z0] = await boat();
    console.log('starts at', x0, z0);
    for (const [i, [x, y]] of [[375, 40], [375, 60], [375, 60], [375, 70], [375, 90], [375, 90], [375, 90]].entries()) {
      if ((await cliff()).ph) break;
      await tap(x, y);
      await t.sleep(1400);
      console.log(i, JSON.stringify(await boat()), JSON.stringify(await cliff()));
      if (i % 2 === 0) await shot('row' + i);
    }
  }
  if (PART.includes('try')) {
    if (!PART.includes('row')) {
      await open('By boat to the castle: on the way');
      for (let i = 0; i < 9 && !(await cliff()).ph; i++) (await tap(375, 70), await t.sleep(1400));
    }
    await beat('foot', 2.6, 'foot');
    await beat('try', 1, 'try0');
    for (const n of [1, 2]) {
      await tap();
      await t.sleep(900);
      await shot('try' + n);
      console.log(JSON.stringify(await cliff()));
    }
    await tap();
    await beat('reach', 1, 'try3');
    await beat('reach', 4.6, 'edge');
    await beat('wobble', 1, 'wobble');
    await beat('fall', 0.4, 'fall');
    await beat('heap', 0.8, 'heap');
  }
  if (PART.includes('whale')) {
    if (!PART.includes('try')) {
      await open('By boat to the castle: the first try is done');
      for (let i = 0; i < 9 && !(await cliff()).ph; i++) (await tap(375, 70), await t.sleep(1400));
    }
    await beat('whale', 2.4, 'whale');
    await beat('whale', 5, 'whale-puff');
    await tap(150, 170);
    await beat('dive', 0.9, 'dive');
    await beat('lift', 2, 'lift');
    await beat('lift', 3.4, 'lift2');
    await beat('top', 2.6, 'top');
    await beat('top', 5.7, 'top-hang');
    await beat('down', 0.8, 'down');
    await beat('wet', 1.6, 'wet');
    await beat('bird', 1.4, 'bird1');
    await beat('bird', 3.2, 'bird2');
    await beat('bird', 5.4, 'bird3');
    await beat('bird', 8.6, 'feather');
    await beat('bird', 11, 'feather2');
    await beat('idea', 1.4, 'kick');
    await beat('idea', 4.4, 'heli');
    await beat('idea', 12, 'dots');
    await beat('idea', 17, 'witch');
    for (let i = 0; i < 60 && (await cliff()).ph; i++) await t.sleep(300);
    console.log('after', JSON.stringify(await js('__p.gear ? { s: __p.gear().sawMama, f: __p.gear().feathers, c: __p.gear().cliff } : null')), JSON.stringify(await cliff()));
    await t.sleep(600);
    await tap(150, 270);
    await t.sleep(2500);
    await shot('away');
    await tap(150, 290);
    await t.sleep(4000);
    await shot('away2');
    console.log(JSON.stringify(await boat()), JSON.stringify(await cliff()));
  }
  for (const l of t.logs) if (/error|undefined|not a/i.test(l)) console.log('LOG', l.slice(0, 300));
}
