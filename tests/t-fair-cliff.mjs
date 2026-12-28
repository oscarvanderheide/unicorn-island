// By boat to the castle (docs/islands/regenboog-fair-plan.md): rowed, tapped and watched, a picture at every beat.
//   SPEED=3 ONLY=where,row,try,whale,again,on,west,land node cdp.mjs tests/t-fair-cliff.mjs      (on: to the witch by taps on the parrot; BEATS=top,heli: only these pictures; ONLY=castle CASTLE='The castle island')
//   UP=1: the phone upright. With whale: WHO=fenna she rows, FROM=145 they come to the cliff there
const [W, H] = process.env.UP ? [390, 700] : [750, 313];
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/cliff-${process.env.UP ? 'up-' : ''}${n}.png`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${process.env.WHO ? '&who=' + process.env.WHO : ''}`);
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
      if (process.env.BEATS && !process.env.BEATS.split(',').includes(name)) return;
      for (let i = 0; i < secs * 8; i++) {
        const c = await cliff();
        if (c.ph === ph && c.p >= p) {
          // (nearly still for the picture, which takes a while)
          await t.ev('__p.speed(0.1)');
          await shot(name);
          await t.ev('__p.speed(3)');
          return c;
        }
        if ((c.aboard || !c.wanted) && !c.ph) break;
        await t.sleep(80);
      }
      console.log('FAIL never came to', ph, p, JSON.stringify(await cliff()));
      throw new Error('the film did not get there');
    },
    tap = (x = W / 2, y = H / 2) => t.click(x, y);
  const PART = (process.env.ONLY || 'row,try,whale,after').split(',');
  // the whale afterwards: a tap, and up they go again
  const again = async () => {
    for (let i = 0; i < 200 && (await cliff()).ph; i++) await t.sleep(400);
    for (let i = 0; i < 60 && (await cliff()).rest < 1; i++) await t.sleep(200);
    await shot('rest');
    await t.click(...(await js(`__p.screenOf('kliffwalvis')`)).slice(0, 2));
    await beat('dive', 0.3, 'again-dive');
    await beat('top', 3, 'again-top');
    for (let i = 0; i < 200 && (await cliff()).ph; i++) await t.sleep(200);
    await t.sleep(1200);
    await shot('again-after');
    console.log('again', JSON.stringify(await cliff()));
  };
  // where to? The look ahead to the castle as soon as they sit in the boat; then they lie still; and she stands about on the jetty
  if (PART.includes('where')) {
    await open('The fair: the star is hers, the sea is open');
    for (let i = 0; i < 40 && (await cliff()).dry < 9; i++) await t.sleep(200);
    await shot('dry');
    await t.ev(`__p.tap('boot')`);
    const when = async (key, p, name) => {
      if (process.env.BEATS && !process.env.BEATS.split(',').includes(name)) return;
      for (let i = 0; i < 300; i++) {
        const c = await cliff();
        if (c[key] >= p) {
          await t.ev('__p.speed(0.1)');
          await shot(name);
          await t.ev('__p.speed(3)');
          return;
        }
        await t.sleep(60);
      }
      throw new Error('never came to ' + key + ' ' + p + ' ' + JSON.stringify(await cliff()));
    };
    for (const [p, name] of [
      [0.7, 'ahead0'],
      [2.2, 'ahead1'],
      [3.4, 'ahead2'],
      [5.4, 'ahead3'],
      [11.2, 'ahead4']
    ])
      await when('ahead', p, name);
    await when('still', 5, 'still5');
    await when('still', 9.5, 'still9');
  }
  // rowed from the fair's jetty by taps towards the castle
  if (PART.includes('row')) {
    await open('The fair: the star is hers, the sea is open');
    let mode = null;
    for (let i = 0; i < 24 && mode !== 'sail'; i++) {
      // (again now and then: a tap before she stands there is lost)
      if (i % 8 === 0 && !mode) await t.ev(`__p.tap('boot')`);
      await t.sleep(500);
      mode = (await js(`__p.toy('boot')`)).mode;
    }
    if (mode !== 'sail') {
      await shot('notin');
      throw new Error('not in the boat: ' + JSON.stringify([await js(`__p.toy('boot')`), await js('__p.info()')]));
    }
    // north along the fair's west side, then to what stands on the horizon
    for (let i = 0; i < 18 && !(await cliff()).ph; i++) {
      const [x, z] = await boat(),
        c = await cliff();
      if (i % 2 === 0) (await shot('row' + i), console.log(i, x.toFixed(0), z.toFixed(0), JSON.stringify(c)));
      if (c.view > 0.5) await tap(...(z > 30 ? [430, 100] : [375, 110]));
      else await tap(...(z > 66 ? [300, 60] : [375, 30]));
      await t.sleep(1500);
    }
    if (!(await cliff()).ph) throw new Error('did not get to the cliff');
    console.log('at the cliff', JSON.stringify(await boat()), JSON.stringify(await cliff()));
  }
  if (PART.includes('try')) {
    if (!PART.includes('row')) {
      await open('By boat to the castle: on the way');
      for (let i = 0; i < 9 && !(await cliff()).ph; i++) (await tap(375, 70), await t.sleep(1400));
    }
    await beat('foot', 3, 'foot');
    await beat('foot', 9, 'foot-mama');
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
    await beat('fall', 0.5, 'fall1');
    await beat('heap', 0.8, 'heap');
    await beat('heap', 2.7, 'heap2');
  }
  if (PART.includes('again') && !PART.includes('whale')) {
    await open('By boat to the castle: the feather, on to the witch');
    for (let i = 0; i < 40 && Math.hypot((await boat())[0] - 154, (await boat())[1] - 21) > 2.5; i++) (await t.ev('__p.sail(154, 21)'), await t.sleep(500));
    await again();
  }
  if (PART.includes('whale')) {
    if (!PART.includes('try')) {
      await open('By boat to the castle: the first try is done');
      await t.sleep(process.env.FROM ? 1500 : 6000);
      for (let i = 0; process.env.FROM && i < 30 && !(await cliff()).ph; i++) (await t.ev(`__p.sail(${process.env.FROM}, 17)`), await t.sleep(600));
      console.log('lying still:', JSON.stringify(await cliff()));
      await shot('still');
      for (let i = 0; i < 9 && !(await cliff()).ph; i++) (await tap(375, 70), await t.sleep(1400));
    }
    await beat('whale', 1.6, 'whale');
    await beat('whale', 4.8, 'whale-stands');
    await beat('whale', 6.6, 'whale-waves');
    await beat('whale', 9.9, 'whale-breath');
    await beat('whale', 11.4, 'whale-puff');
    await tap(150, 170);
    await beat('dive', 0.9, 'dive');
    await beat('lift', 2, 'lift');
    await beat('lift', 3.4, 'lift2');
    await beat('top', 2.6, 'top');
    await beat('top', 8, 'top-hang');
    await beat('down', 0.8, 'down');
    await beat('wet', 1.6, 'wet');
    // the parrot: over the cliff and back, wings are what one needs, he thinks, and
    // he shows them how to flap, a tap and they do it too, three times
    await beat('bird', 1.4, 'bird1');
    for (const [ph, p, name] of [
      ['bird', 4.6, 'bird2'],
      ['up', 2, 'up1'],
      ['up', 3, 'up2'],
      ['up', 4.7, 'up-over'],
      ['up', 6, 'up-gone'],
      ['up', 7.2, 'up-pop'],
      ['up', 8.1, 'up-looks'],
      ['up', 10.4, 'up-down'],
      ['wings', 2.6, 'wings'],
      ['wings', 6.8, 'no-wings'],
      ['ponder', 2.9, 'ponder'],
      ['ponder', 5.75, 'aha']
    ])
      await beat(ph, p, name);
    for (const n of [0, 1, 2]) {
      await beat('show', 0.6, 'show' + n);
      await tap(375, 156);
      await beat('along', 0.7, `along${n}a`);
      await beat('along', 1.5, `along${n}b`);
      if (n === 2) await beat('along', 2.3, 'along2c');
    }
    for (const [ph, p, name] of [
      ['laugh', 2.6, 'laugh'],
      ['laugh', 4.4, 'loose'],
      ['laugh', 6, 'falling'],
      ['wing', 0.8, 'on-back'],
      ['wing', 3.4, 'flap-soft'],
      ['wing', 8, 'flap-hard'],
      ['wing', 9.9, 'nothing'],
      ['sad', 2, 'sad'],
      ['sad', 3.7, 'take'],
      ['sad', 4.9, 'hold'],
      ['sad', 5.85, 'hair'],
      ['idea', 2.6, 'heli'],
      ['idea', 4.4, 'heli-laugh'],
      ['idea', 11, 'dots'],
      ['idea', 16, 'witch'],
      ['idea', 19.2, 'witch-cheer']
    ])
      await beat(ph, p, name);
    for (let i = 0; i < 400 && (await cliff()).ph; i++) await t.sleep(300);
    // the story goes on: seen, saved, the feather hers and in her hair, the parrot ahead of them
    const c = await cliff();
    console.log('after', JSON.stringify(c), JSON.stringify(await js('__p.hint()')), JSON.stringify(await js('__p.ride().feathers')));
    if (c.ph || c.wanted || !c.aboard || !(await js('__p.ride().feathers')).includes('papegaai')) throw new Error('the story does not go on');
    if (PART.includes('again')) return again();
    await t.sleep(600);
    await tap(150, 270);
    await t.sleep(2500);
    await shot('away');
    await tap(150, 290);
    await t.sleep(4000);
    await shot('away2');
    console.log(JSON.stringify(await boat()), JSON.stringify(await cliff()));
  }
  // and on to the witch, with taps on the parrot and nothing else
  if (PART.includes('on')) {
    if (!PART.includes('whale')) await open('By boat to the castle: the feather, on to the witch');
    const t0 = Date.now();
    let said = '';
    for (let i = 0, n = 0; i < 120; i++) {
      const c = await cliff(),
        at = await js(`({ set: __p.info().set, girl: __p.posOf('girl').map(v => +v.toFixed(1)), mode: __p.toy('boot').mode, playing: !!__p.playing() })`),
        now = at.set + ' ' + at.mode;
      if (now !== said || i % 12 === 0) {
        console.log(((Date.now() - t0) / 1000).toFixed(0), JSON.stringify(at), JSON.stringify(c.guide));
        await shot('on' + n++);
      }
      said = now;
      if (at.set === 'bos' && at.playing) {
        await t.sleep(1200);
        await shot('on-witch');
        console.log('in the forest something plays, her', JSON.stringify(at.girl), 'the witch', JSON.stringify(await js(`__p.posOf('heks')`)), JSON.stringify((await cliff()).guide));
        break;
      }
      if (c.guide && !(at.mode && at.mode !== 'sail')) {
        const [x, y] = await js(`__p.screenOf('kliffpapegaai')`);
        if (!at.mode) console.log('  he', Math.round(x), Math.round(y), 'she', JSON.stringify(at.girl), x < 40 || x > 710 || y < 40 || y > 280 ? 'OUT OF THE PICTURE' : '');
        await tap(Math.max(60, Math.min(690, x)), Math.max(75, Math.min(250, y)));
      }
      await t.sleep(700);
    }
  }
  // west: the game opened again after the feather, into the boat with her sister, out at the forest's own jetty, and to the witch
  if (PART.includes('west')) {
    await open('By boat to the castle: the feather, on to the witch');
    await t.ev(`__p.toyDo('boot', 'goTo', 112, 74)`);
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
    for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
    await t.sleep(3500);
    const boot = () => js(`__p.toy('boot')`);
    if ((await boot()).mode !== 'sail') {
      const [x, z] = await boat();
      await tap(...(await js(`__p.screenOf(${x}, 0, ${z})`)));
      for (let i = 0; i < 25 && (await boot()).mode !== 'sail'; i++) await t.sleep(300);
    }
    await t.sleep(800);
    await shot('west-boat');
    console.log('in the boat', (await boot()).mode, 'she', JSON.stringify(await js(`__p.posOf('girl')`)), 'sister', JSON.stringify(await js(`__p.posOf('zus')`)));
    const b = await boot(),
      m = b.moors[b.names.indexOf('bos')];
    await t.ev(`__p.toyDo('boot', 'launch', 'bos')`);
    await t.sleep(500);
    await t.ev(`__p.toyDo('boot', 'goTo', ${m[0] - 6}, ${m[1] + 6})`);
    await t.sleep(300);
    await t.ev(`__p.toyDo('boot', 'goTo', ${m[0]}, ${m[1] + 2})`);
    for (let i = 0; i < 40; i++) {
      const c = await cliff(),
        at = await js(`({ set: __p.info().set, girl: __p.posOf('girl').map(v => +v.toFixed(1)), mode: __p.toy('boot').mode, playing: !!__p.playing() })`),
        p = c.guide && (await js(`__p.screenOf('kliffpapegaai')`)).map(Math.round);
      console.log('west', i, JSON.stringify(at), JSON.stringify(c.guide), JSON.stringify(p));
      if (i % 3 === 0) await shot('west' + i / 3);
      if (at.set === 'bos' && at.playing && !at.mode) break;
      if (p && !at.mode) await tap(...p);
      await t.sleep(700);
    }
    await t.sleep(900);
    await shot('west-witch');
  }
  // back to the fair's jetty, and out of the boat, all three
  if (PART.includes('land')) {
    if (PART.length === 1) await open('By boat to the castle: the feather, on to the witch');
    for (let i = 0; i < 200 && (await cliff()).ph; i++) await t.sleep(600);
    for (let i = 0; i < 30 && (await js(`__p.toy('boot')`)).mode === 'sail'; i++) {
      const [x, z] = await boat(),
        to = z < 45 && x > 100 ? [92, 42] : z < 70 ? [92, 74] : [98.5, 73.5],
        l = Math.hypot(to[0] - x, to[1] - z) || 1,
        cx = 375 + (150 * (to[0] - x)) / l,
        cy = 170 + (95 * (to[1] - z)) / l;
      await tap(cx, cy);
      await t.sleep(1300);
    }
    await t.sleep(1500);
    await shot('land');
    console.log('at', JSON.stringify(await boat()), JSON.stringify(await js(`(z => z && [z.x, z.z, z.lift, z.out])(__p.zus?.())`).catch(() => 0)));
    console.log('landed', JSON.stringify((await js(`__p.toy('boot')`)).mode), JSON.stringify(await cliff()));
    await t.sleep(3000);
    await shot('land2');
  }
  // on the castle's own island there is no cliff
  if (PART.includes('castle')) {
    await open(process.env.CASTLE);
    await shot('castle');
    console.log('castle', JSON.stringify(await cliff()));
  }
  for (const l of t.logs) if (/error|undefined|not a/i.test(l)) console.log('LOG', l.slice(0, 300));
}
