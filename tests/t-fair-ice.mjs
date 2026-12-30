// The ice cream house of the fair (fair-ice.js):   ONLY=make,hands,give node cdp.mjs tests/t-fair-ice.mjs
//   make: a tap on the house, an ice cream made with a finger, and in her hand on the square     white: before the surprise
//   hands: both girls close up, every way round, standing and walking, and three licks     give: the unicorn, her sister and everybody on the street
import fs from 'node:fs';
export default async function (t) {
  const only = (process.env.ONLY || 'make,hands').split(','),
    at = [155.05, 53.53],
    base = `http://127.0.0.1:${process.env.SERVE || 8765}`,
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    up = async () => { for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250); await t.sleep(1500); },
    until = async (e, secs = 12) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; },
    state = () => js(`__p.toy('ijshuis')`),
    shot = n => t.shot(`tmp-shots/ijs-${n}.png`),
    put = async (x, z) => { await t.ev(`__p.placeAt(${at[0] + x}, ${at[1] + z})`); await t.sleep(1500); },
    ice = `(await import('/game/icetable.js')).made(0, [[0, 1.3], [2, 1.2], [4, 0.9]], 34)`,
    story = async n => { await t.ev(`__p.story(${JSON.stringify(n)})`); await t.sleep(2500); await up(); await until('!__p.info().playing'); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}/game/?test`);
  await up();
  if (only.includes('white')) {
    await story('The fair: the fairy has asked, the stage door is open');
    await put(0.2, 24.9);
    await shot('white');
  }
  await story('The fair: together again');
  await put(-0.6, 24.6);
  if (only.includes('make')) {
    await shot('street');
    await t.click(...(await js(`__p.point(${at[0] + 3.7}, 1.1, ${at[1] + 24.25})`)));
    console.log('open', await until(`!!document.getElementById('icetable')`), JSON.stringify(await state()));
    const bar = "__p.call('ijshuis', 'table')",
      touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }),
      // (a finger along points of the scene: [x, y, how long it stays there])
      drag = async (list, pic) => {
        const pts = [];
        for (const [x, y, ms] of list) pts.push([await js(`${bar}.at(${x}, ${y})`), ms || 0]);
        await touch('touchStart', pts[0][0]);
        await t.sleep(pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          const [a, b] = [pts[i - 1][0], pts[i][0]];
          for (let n = 1; n <= 8; n++) (await touch('touchMove', [a[0] + ((b[0] - a[0]) * n) / 8, a[1] + ((b[1] - a[1]) * n) / 8]), await t.sleep(25));
          await t.sleep(pts[i][1]);
          if (pic && pic[i]) await shot(pic[i]);
        }
        await touch('touchEnd');
        console.log(JSON.stringify(await js(`${bar}.state()`)));
      };
    await t.sleep(700);
    await shot('bar0');
    // the machine, pressed at the first tap; then the cone carried between two taps, and to a third
    await drag([[-225, 60, 1100], [-225, 60], [-225, 60, 100]], { 1: 'bar1', 2: 'bar1b' });
    await t.sleep(400);
    const c = await js(`${bar}.state()`);
    await drag([[c.cx, c.cy + 40], [-108, 150, 1300], [87, 200, 900], [126, 190, 200]], { 1: 'bar2' });
    await t.sleep(300);
    // into the chocolate
    const d = await js(`${bar}.state()`);
    await drag([[d.cx, d.cy + 40], [-300, 200], [-385, 180, 500], [-385, 235, 500], [-385, 120, 400], [-150, 200, 200]], { 3: 'bar3', 5: 'bar4' });
    await t.sleep(700);
    await drag([[292, 140, 60]]);
    await t.sleep(1000);
    await drag([[362, 140, 60]]);
    await t.sleep(900);
    const e = await js(`${bar}.state()`);
    await drag([[428, 140], [e.cx + 14, e.cy - e.top * 0.6 + 20, 100]]);
    await t.sleep(900);
    await shot('bar5');
    // held on when it is as high as it can be: it runs down along the side, and the unicorn comes for it
    await drag([[165, 60, 2600], [165, 60]]);
    await t.sleep(900);
    await shot('bar6');
    console.log(JSON.stringify(await js(`${bar}.state()`)));
    const h = await js(`${bar}.state()`);
    await drag([[h.cx, h.cy + 40], [338, 280, 100]]);
    await t.sleep(300);
    await shot('bar7');
    await t.sleep(1700);
    console.log('made', JSON.stringify(await state()));
    await shot('held');
  }
  if (only.includes('give')) {
    for (const [who, x, z] of [['unicorn'], ['zus'], ['gast-zebra', 0.1, 21.9], ['gast-kangoeroe', -7.2, 22.3], ['gast-olifant', -3.9, 16.7], ['popcornpanda', -5.9, 16.5], ['gast-stelten', -0.6, 17.2], ['gast-giraf', 1.7, 14.3], ['gast-nijlpaard', -6.3, 12.2], ['fee', 0.35, 18.5]].filter(([n]) => !process.env.WHO || process.env.WHO.split(',').includes(n))) {
      if (x !== undefined) await put(x + (x > -3 ? -0.9 : 0.9), z + 0.7);
      await t.ev(`(async () => __p.toyDo('ijshuis', 'take', ${ice}))()`);
      await t.sleep(300);
      await t.ev(`__p.tap('${who}')`);
      const eats = await until(`__p.dbg.figures.find(f => f.name === '${who}').taking`, 6);
      await t.sleep(700);
      const crop = async n => {
        const p = await js(`(f => [...__p.point(f.x, f.g.position.y + f.H * 0.6, f.z), f.H])(__p.dbg.figures.find(f => f.name === '${who}'))`);
        const { result: { data } } = await t.send('Page.captureScreenshot', { format: 'png', clip: { x: p[0] - 60, y: p[1] - 60, width: 120, height: 120, scale: 3 } });
        fs.writeFileSync(`tmp-shots/ijs-give-${who}-${n}.png`, Buffer.from(data, 'base64'));
      };
      await crop('a');
      await until(`__p.toy('ijshuis').tongues.includes('${who}')`, 6);
      await t.sleep(600);
      await crop('b');
      console.log(who, eats, JSON.stringify((await state()).tongues));
    }
  }
  if (only.includes('hands')) {
    const near = async n => {
      const p = await js(`(f => __p.point(f.x, f.g.position.y + f.H * 0.62, f.z))(__p.dbg.girl())`),
        { result } = await t.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.max(0, p[0] - 48), y: Math.max(0, p[1] - 48), width: 96, height: 96, scale: 4 } });
      fs.writeFileSync(`tmp-shots/ijs-hand-${n}.png`, Buffer.from(result.data, 'base64'));
    };
    await put(-3, 21);
    for (const cone of [0, 1]) {
      const who = await t.ev('__p.dbg.girl().kid');
      await t.ev(`(async () => __p.toyDo('ijshuis', 'take', ${ice.replace('made(0', `made(${cone}`)}))()`);
      for (const [n, v, face] of [['front', 'front', 1], ['right', 'side', 1], ['left', 'side', -1], ['back', 'back', 1]]) {
        await t.ev(`__p.dbg.girl().face = ${face}; __p.face('${v}')`);
        await t.sleep(500);
        await near(`${who}-${n}`);
      }
      for (const [n, x, z] of [['walkright', 0, 21], ['walkback', 0, 18.5]]) {
        await t.ev(`__p.walkTo(${at[0] + x}, ${at[1] + z})`);
        await t.sleep(450);
        await near(`${who}-${n}`);
        await t.sleep(1500);
      }
      await t.ev(`__p.face('front')`);
      for (const i of [1, 2, 3]) {
        await t.ev(`__p.tap('girl')`);
        await t.sleep(600);
        await near(`${who}-lick${i}`);
        console.log(who, i, JSON.stringify(await state()));
      }
      await t.ev('__p.swap()');
      await t.sleep(1500);
    }
  }
  console.log(t.logs.filter(l => l.startsWith('EXC')).join('\n') || 'no errors');
}
