// The sheet to try, played with a finger:   ROOD=0 SPEED=1 node cdp.mjs tests/icecream/try.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/icecream/try.html`);
  await t.sleep(800);
  await t.shot('tmp-shots/ice-0.png');
  const box = await t.ev(`JSON.stringify([...document.querySelectorAll('.ic-f,.ic-board,.ic-b')].map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height]; }))`),
    B = JSON.parse(box),
    touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }),
    tap = async i => { await touch('touchStart', B[i]); await touch('touchEnd'); await t.sleep(150); },
    pour = async (secs, dx = 0) => {
      const [x, y] = B[6];
      await touch('touchStart', [x, y]);
      for (let i = 1; i <= 10; i++) { await t.sleep(secs * 100); if (dx) await touch('touchMove', [x + (dx * i) / 10, y]); }
    };
  console.log(box);
  await pour(1.2); await t.shot('tmp-shots/ice-1.png'); await touch('touchEnd');
  await tap(2); await pour(0.9, 14); await touch('touchEnd');
  await tap(4); await pour(0.8, -20); await touch('touchEnd');
  await t.sleep(300);
  await t.shot('tmp-shots/ice-2.png');
  await touch('touchStart', B[7]);
  for (let i = 0; i < 40; i++) { await touch('touchMove', [B[6][0] + Math.sin(i) * 26, B[6][1] - 40]); await t.sleep(25); if (i === 25) await t.shot('tmp-shots/ice-3.png'); }
  await touch('touchEnd'); await t.sleep(700);
  await t.shot('tmp-shots/ice-4.png');
  console.log(await t.ev('JSON.stringify(__ice.state())'));
  await pour(6); await t.shot('tmp-shots/ice-5.png'); await touch('touchEnd');
  await tap(9); await t.sleep(500); await t.shot('tmp-shots/ice-6.png');
  console.log(t.logs.filter(l => l.startsWith('EXC')).join('\n') || 'no errors');
}
