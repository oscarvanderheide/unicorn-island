// Each kind of animal on her head (play-table.js, seats.js HEADS), close up at Oscar's phone size: one picture per kind,
// tmp-shots/head-<kind>.png, and all of them on one sheet tmp-shots/head-sheet.png.
// SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-headseats.mjs   (KINDS=hert,egel; FACES=1,-1)
import fs from 'node:fs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const base = 'http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test';
  await t.go(base);
  await t.ev('localStorage.clear()');
  await t.go(base + '&v=' + Date.now());
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const kind = n =>
    n
      .replace(/^feest-/, '')
      .replace(/-(huis|duik|staand)$/, '')
      .replace(/[0-9]+$/, '');
  const want = process.env.KINDS ? process.env.KINDS.split(',') : null,
    list = {};
  for (const n of await t.ev('__p.petNames()'))
    if (!list[kind(n)] && (!want || want.includes(kind(n)))) list[kind(n)] = n;
  fs.mkdirSync('tmp-shots', { recursive: true });
  const faces = (process.env.FACES || '1,-1').split(',').map(Number);
  for (const [kind, name] of Object.entries(list)) {
    for (const face of faces) {
      await t.ev(`__p.watch('excuse', 3)`);
      await t.ev(`{const g=__p.dbg.figures.find(q=>q.name==='girl'); g.face=${face}}`);
      const ok = await t.ev(`__p.onHead(${JSON.stringify(name)})`);
      if (!ok) {
        console.log(kind, 'not a pet');
        break;
      }
      await t.sleep(900);
      const c = await t.ev(
        `(()=>{const g=__p.dbg.figures.find(q=>q.name==='girl');return __p.point(g.x,g.g.position.y+g.H*0.9,g.z)})()`
      );
      const r = await t.send('Page.captureScreenshot', {
        format: 'png',
        clip: { x: Math.max(0, c[0] - 110), y: Math.max(0, c[1] - 130), width: 220, height: 220, scale: 2 }
      });
      const file = `tmp-shots/head-${kind}${face < 0 ? '-l' : ''}.png`;
      fs.writeFileSync(file, Buffer.from(r.result.data, 'base64'));
      console.log(
        kind,
        face,
        JSON.stringify((await t.ev("__p.toy('playTable')"))?.attached?.filter(([n, a]) => a === 'head') || null),
        file
      );
      // off again: onto the ground beside her
      await t.ev(`__p.offHead && __p.offHead(${JSON.stringify(name)})`);
    }
  }
}
