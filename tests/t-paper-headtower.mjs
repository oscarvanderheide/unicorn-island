// A tower on her head (play-table.js crowned): the deer put on her head, then a squirrel and a hedgehog dragged on by a
// finger, as a child does; then with a crown, with a bun and with curls, and while she walks. Close-ups go to
// tmp-shots/headtower-<step>.png. SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-headtower.mjs
import fs from 'node:fs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const base = 'http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test';
  await t.go(base);
  await t.ev('localStorage.clear()');
  await t.go(base + '&v=' + Date.now());
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  fs.mkdirSync('tmp-shots', { recursive: true });
  const fig = n => `__p.dbg.figures.find(f=>f.name==='${n}')`;
  const at = (n, k) => t.ev(`((f)=>__p.point(f.x,f.g.position.y+f.H*${k},f.z))(${fig(n)})`);
  const shot = async step => {
    const c = await t.ev(`(()=>{const g=${fig('girl')};return __p.point(g.x,g.g.position.y+g.H*0.9,g.z)})()`);
    const r = await t.send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: Math.max(0, c[0] - 110), y: Math.max(0, c[1] - 150), width: 220, height: 240, scale: 2 }
    });
    fs.writeFileSync(`tmp-shots/headtower-${step}.png`, Buffer.from(r.result.data, 'base64'));
    const att = (await t.ev("__p.toy('playTable')")).attached.filter(([, a]) => a === 'head' || a.startsWith('hat'));
    console.log(step, JSON.stringify(att));
  };
  await t.ev(`__p.onHead('hert')`);
  await t.sleep(900);
  await shot('1-deer');
  for (const [rider, onto, step] of [
    ['eekhoorn', 'hert', '2-squirrel'],
    ['egel', 'eekhoorn', '3-hedgehog']
  ]) {
    await t.ev(`__p.watch('excuse', 4)`);
    await t.ev(`{const f=${fig(rider)}, g=${fig('girl')}; f.x=g.x+0.9; f.z=g.z+0.5; f.g.position.set(f.x, f.g.position.y, f.z)}`);
    await t.sleep(600);
    const from = await at(rider, 0.45),
      to = await at(onto, 0.75);
    await touch('touchStart', from);
    await t.sleep(400);
    for (let k = 1; k <= 8; k++) {
      await touch('touchMove', [from[0] + ((to[0] - from[0]) * k) / 8, from[1] + ((to[1] - from[1]) * k) / 8]);
      await t.sleep(60);
    }
    await t.sleep(500);
    await touch('touchEnd');
    await t.sleep(1500);
    await shot(step);
  }
  console.log('depth', await t.ev(`['girl','hert','eekhoorn','egel'].map(n=>n+' '+${'__p.dbg.figures'}.find(f=>f.name===n).g.position.z.toFixed(3)).join(', ')`));
  for (const [look, step] of [
    [`__p.wear(['kroon'])`, '4-crown'],
    [`__p.wear([]); __p.look({ style: 'knot' })`, '5-bun'],
    [`__p.look({ style: 'krul' })`, '6-curls']
  ]) {
    await t.ev(look);
    await t.sleep(900);
    await shot(step);
  }
  await t.ev(`__p.look({ style: 'staart' })`);
  await t.ev(`{const g=${fig('girl')}; __p.walkTo(g.x-3, g.z)}`);
  await t.sleep(700);
  await shot('7-walking');
  await t.sleep(250);
  await shot('8-walking');
}
