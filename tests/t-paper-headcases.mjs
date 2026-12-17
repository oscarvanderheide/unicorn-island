// An animal on her head in the cases t-paper-headseats.mjs leaves out: Fenna, every hair style, seen from the front and
// from behind, sitting, and swimming. Close-ups: tmp-shots/headcase-<case>.png. RIDER=hert by default.
// SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-headcases.mjs   (ONLY=fenna|hair|views|sit|swim)
import fs from 'node:fs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY,
    rider = process.env.RIDER || 'hert';
  fs.mkdirSync('tmp-shots', { recursive: true });
  const open = async q => {
    const base = `http://127.0.0.1:${port}/game/?test&${q}`;
    await t.go(base);
    await t.ev('localStorage.clear()');
    await t.go(base + '&v=' + Date.now());
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
  };
  const shot = async name => {
    const c = await t.ev(`(()=>{const g=__p.dbg.figures.find(q=>q.name==='girl');return __p.point(g.x,g.g.position.y+g.pose.position.y+g.H*0.9,g.z)})()`);
    const r = await t.send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: Math.max(0, c[0] - 50), y: Math.max(0, c[1] - 70), width: 100, height: 100, scale: 4 }
    });
    fs.writeFileSync(`tmp-shots/headcase-${name}.png`, Buffer.from(r.result.data, 'base64'));
    const a = (await t.ev("__p.toy('playTable')")).attached.find(([n]) => n === rider);
    console.log(name, a ? a[1] : 'not on her');
  };
  const put = async () => {
    await t.ev(`__p.watch('excuse', 3); __p.onHead('${rider}')`);
    await t.sleep(900);
  };
  if (!only || only === 'fenna') {
    await open('set=bos&who=fenna');
    await put();
    await shot('fenna');
    await t.ev(`__p.dbg.figures.find(q=>q.name==='girl').face=-1`);
    await t.sleep(700);
    await shot('fenna-l');
  }
  if (!only || only === 'hair') {
    await open('set=bos');
    await put();
    for (const style of ['staart', 'twee', 'kort', 'lang', 'krul', 'knot']) {
      await t.ev(`__p.look({ style: '${style}' })`);
      await t.sleep(800);
      await shot('hair-' + style);
    }
    await t.ev(`__p.look({ style: 'staart', body: 'jongen' })`);
    await t.sleep(800);
    await shot('hair-boy');
  }
  if (!only || only === 'views') {
    await open('set=bos');
    await put();
    for (const v of ['front', 'back']) {
      await t.ev(`__p.watch('excuse', 3); __p.face('${v}')`);
      await t.sleep(800);
      await shot('view-' + v);
    }
    // the way she really turns: walking towards the camera and away from it
    await t.ev(`__p.face('side')`);
    for (const [dz, name] of [
      [3, 'walk-towards'],
      [-3, 'walk-away']
    ]) {
      await t.ev(`{const g=__p.dbg.figures.find(q=>q.name==='girl'); __p.walkTo(g.x, g.z+${dz})}`);
      await t.sleep(700);
      await shot(name + '-' + (await t.ev(`__p.view()`)));
      await t.sleep(2500);
    }
  }
  if (!only || only === 'sit') {
    await open('set=bos');
    await put();
    await t.ev(`__p.pose('sit')`);
    await t.sleep(900);
    await shot('sit');
    await t.ev(`__p.pose(null)`);
  }
  if (!only || only === 'swim') {
    await open('set=dorp');
    await t.ev('__p.open(); __p.gear({ snorkel: false, hook: false })');
    const w = await t.ev(`__p.places('wei')`),
      mid = [w.pool[0] + 4.1, w.pool[1] + 0.3];
    await t.ev(`__p.placeAt(${w.pool[0] - 0.6}, ${w.pool[1] + 1.4})`);
    await t.sleep(2400);
    await put();
    await t.ev(`__p.walkTo(${mid[0]}, ${mid[1]})`);
    for (let i = 0; i < 32 && !(await t.ev(`__p.toy('duiken').swimming`)); i++) await t.sleep(250);
    await t.sleep(1500);
    await shot('swim');
  }
}
