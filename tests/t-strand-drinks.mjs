// Her own drink at the beach bar, in the game (beach-drinks.js):   ONLY=bar|hands|give|ko|kid|flat|turtle node cdp.mjs tests/t-strand-drinks.mjs
//   bar: a finger on the bar, a drink made with the blender, in her hand, three sips     hands: both girls close up, every way round
//   give: people who are simply glad     ko, kid, turtle: their own answers, as strips (NEAR=1: closer)   flat: the coloured castle
//   CALM=1: a drink that was hardly whirled
import fs from 'node:fs';
import { film } from './film.mjs';
export default async function (t) {
  const only = (process.env.ONLY || 'bar').split(','),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    until = async (e, secs = 12) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; },
    shot = n => t.shot(`tmp-shots/drinks-${n}.png`),
    state = () => js(`__p.toy('club').drinks`),
    S = (a, n) => Array(n).fill(a),
    wild = { slices: S([0.5, 0.5, 0, 0], 32), fizz: 0.85, straw: 0, umb: 1 },
    berry = { slices: S([0.5, 0, 0.5, 0], 32), fizz: 0.9, straw: null, umb: 2 },
    calm = { slices: [...S([1, 0, 0, 0], 8), ...S([0, 1, 0, 0], 8), ...S([0, 0, 1, 0], 8), ...S([0, 0, 0, 1], 8)], fizz: 0.12, straw: 1, umb: null },
    drink = process.env.CALM ? calm : berry,
    take = d => t.ev(`__p.call('club', 'take', ${JSON.stringify(d)})`),
    fig = n => `__p.dbg.figures.find(f => f.name === '${n}')`,
    close = async (n, who, half, up = 0.6) => {
      const p = await js(`(f => __p.point(f.x, f.g.position.y + f.H * ${up}, f.z))(${who})`),
        { result } = await t.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.max(0, p[0] - half), y: Math.max(0, p[1] - half), width: half * 2, height: half * 2, scale: 200 / half } });
      fs.mkdirSync('tmp-shots', { recursive: true });
      fs.writeFileSync(`tmp-shots/drinks-${n}.png`, Buffer.from(result.data, 'base64'));
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  await until('!!window.__p && !!__p.places', 20);
  const P = await js(`__p.places('strand')`),
    put = async (x, z) => { await t.ev(`__p.placeAt(${P.club[0] + x}, ${P.club[1] + 3.85 + z})`); await t.sleep(1200); };
  if (only.includes('bar')) {
    await put(0.2, -3.6);
    const b = await js(`(f => __p.point(f.x + 0.9, f.g.position.y + f.H * 0.3, f.z))(${fig('strandbar')})`);
    await t.click(...b);
    console.log('open', await until(`!!document.getElementById('drinkbar')`));
    await t.sleep(600);
    const T = `__p.call('club', 'table')`, tap = async (x, y) => t.click(...(await js(`${T}.at(${x}, ${y})`)));
    for (const i of [0, 1, 0, 2, 0, 1, 2, 0]) { await tap(...[[-404, 300], [-306, 265], [-218, 285]][i]); await t.sleep(330); }
    await until(`${T}.state().lid`, 8);
    await tap(0, 295); await t.sleep(900); await shot('bar-whirl');
    await until(`${T}.state().bits === 0 && ${T}.state().spin < 0.05`, 12);
    await tap(192, 270); await t.sleep(900); await tap(299, 270); await t.sleep(1300); await shot('bar-made');
    await t.click(...(await js(`${T}.at(412, 226)`)));
    console.log('in her hand', await until(`!!__p.toy('club').drinks.held`, 8), JSON.stringify(await state()));
    await until(`!document.getElementById('drinkbar')`, 5); await t.sleep(300); await shot('bar-held');
    for (let i = 0; i < 3; i++) { await t.ev(`__p.tap('girl')`); await t.sleep(200); await shot('bar-sip' + i); await t.sleep(700); }
    await t.sleep(400); console.log('drunk', JSON.stringify(await state())); await shot('bar-empty');
  }
  if (only.includes('hands')) {
    await put(-1.5, -0.6);
    for (let g = 0; g < 2; g++) {
      const who = await t.ev('__p.dbg.girl().kid');
      await take(g ? calm : wild);
      for (const [n, v, face] of [['front', 'front', 1], ['right', 'side', 1], ['left', 'side', -1], ['back', 'back', 1]]) {
        await t.ev(`__p.dbg.girl().face = ${face}; __p.face('${v}')`); await t.sleep(350); await close(`${g}-${n}`, '__p.dbg.girl()', 48);
      }
      await t.ev(`__p.dbg.girl().face = 1; __p.face('side')`); await t.ev(`__p.tap('girl')`); await t.sleep(160); await close(`${g}-sipside`, '__p.dbg.girl()', 48); await t.sleep(900);
      await t.ev(`__p.face('front')`); await t.ev(`__p.tap('girl')`); await t.sleep(160); await close(`${g}-sipfront`, '__p.dbg.girl()', 48); await t.sleep(900);
      await t.ev('__p.swap()'); await t.sleep(1200);
    }
  }
  if (only.includes('give')) {
    for (const [who, x, z] of [['ijsverkoper', -2.3, 1.4], ['zonnebader', 4.6, 2.8], ['badmeester', 8.3, 4.9], ['vader', -9.6, 3.5], ['gitarist'], ['unicorn']]) {
      if (x !== undefined) await put(x, z);
      await take(who === 'vader' ? calm : wild); await t.sleep(200);
      await t.ev(`__p.tap('${who}')`);
      const drinks = await until(`${fig(who)}.taking`, 8);
      await t.sleep(260); await close(`give-${who}-a`, fig(who), 60); await t.sleep(330); await close(`give-${who}-b`, fig(who), 60);
      console.log(who, drinks, 'done', await until(`!${fig(who)}.taking`, 6), JSON.stringify(await state()));
    }
  }
  // who has an answer of their own, tapped with a finger on the screen; then a strip of what they do
  const calmly = !!process.env.CALM,
    strip = async (name, [px, pz], who, up, o) => {
      await put(px, pz); await take(drink); await t.sleep(300);
      await shot(name + '-before');
      await t.click(...(await js(`(f => __p.point(f.x, f.g.position.y + f.H * ${up}, f.z))(${fig(who)})`)));
      console.log(name, 'takes it', await until(`!!(${o.taken})`, 8));
      const reel = await film(t, { cols: 5, scale: 1, crop: [0, 0, 750, 313], ...o });
      if (o.shots) for (const [i, ms] of o.shots.entries()) { await t.sleep(ms); await shot(`${name}-${i}`); }
      await reel.save(`tmp-shots/drinks-${name}${calmly ? '-calm' : ''}.jpg`);
      console.log(name, 'done', await until(`!(${o.taken})`, 12), JSON.stringify(await state()));
    };
  if (only.includes('ko')) await strip('ko', [4.9, -2.4], 'kapitein', 0.6, { taken: `__p.toy('kapitein').gift`, ...(process.env.NEAR ? { every: 0.3, n: 20, cols: 5, scale: 2, crop: [320, 80, 190, 120] } : { every: 0.42, n: 30, cols: 5, crop: [100, 0, 520, 290] }), info: `(g => g ? g.t.toFixed(1) : '')(__p.toy('kapitein').gift)` });
  if (only.includes('kid')) {
    await put(-4.7, 3.5);
    if (!process.env.BARE) for (let i = 0; i < 5; i++) { await t.click(...(await js(`__p.point(${P.club[0] - 3.1}, __p.dbg.girl().y + 0.08, ${P.club[1] + 3.85 + 3.75})`))); await until(`__p.toy('zandkasteel').stage === ${i + 1}`, 6); await t.sleep(200); }
    await strip('kid', [-3.4, 6.1], 'peuter', 0.5, { taken: `__p.toy('peuter').gift`, ...(process.env.NEAR ? { every: 0.42, n: 20, cols: 5, scale: 2, crop: [290, 95, 180, 110] } : { every: 0.33, n: 32, cols: 4, crop: [190, 60, 370, 230] }), info: `__p.toy('peuter').gift` });
    await shot('kid-after');
  }
  // the castle in colours first, then built with a finger (each new piece has them too), and jumped flat with a finger on a tower: sand again
  if (only.includes('flat')) {
    await put(-4.7, 3.5);
    await t.ev(`__p.call('zandkasteel', 'dye', ['#e88a5a', '#f6cd5a', '#9ec5ea'], '#fcf8f1')`); await t.sleep(700); await shot('flat-0');
    const c = () => js(`__p.toy('zandkasteel')`), at = async (x, y, z) => t.click(...(await js(`__p.point(${P.club[0]} + ${x}, __p.dbg.girl().y + ${y}, ${P.club[1] + 3.85} + ${z})`)));
    for (let i = 0; i < 5; i++) { await at(-3.1, 0.08, 3.75); await until(`__p.toy('zandkasteel').stage === ${i + 1}`, 6); await t.sleep(150); }
    await shot('flat-1'); console.log('built', JSON.stringify(await c()));
    await at(-2.9, 0.25, 3.4); console.log('jumped flat: sand again', await until(`(s => s.stage === 0 && s.dyed === 0)(__p.toy('zandkasteel'))`, 8)); await t.sleep(600); await shot('flat-2');
  }
  if (only.includes('turtle')) await strip('turtle', [1.2, 2.4], 'schildpad', 0.5, { taken: `['sip','race','calm'].includes(__p.toy('schildpad').mode)`, every: calmly ? 0.5 : 0.3, n: 32, cols: 4, crop: [150, 60, 500, 230], info: `__p.toy('schildpad').mode + ' ' + __p.toy('schildkrab').mode` });
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
