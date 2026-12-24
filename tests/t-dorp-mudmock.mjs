// The mud kitchen's mockup played with real taps and drags (tests/mudkitchen/mock.js; build it first: node tests/mudkitchen/build-mock.mjs tests/mudkitchen/mock.html)
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/mudkitchen/mock.html`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__m')); i++) await t.sleep(300);
  const st = () => t.ev('__m.state()'), tap = async (x, y) => { await t.click(x / 2, y / 2); await t.sleep(120); };
  const until = async (js, s = 8) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(`(s => ${js})(__m.state())`)) return true; await t.sleep(200); } return false; };
  const ok = (w, q, ...a) => console.log(q ? 'ok  ' : 'FAIL', w, ...a);
  const mouse = (type, x, y) => t.send('Input.dispatchMouseEvent', { type, x: x / 2, y: y / 2, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await t.sleep(500); await t.shot('tmp-shots/mock-1.png');
  await tap(772, 340); ok('basket', await until('s.basket'));
  for (const [x, y] of [[1112, 390], [1152, 374], [1186, 516], [1030, 462], [300, 502]]) await tap(x, y);
  ok('all collected', await until('s.has.length === 5', 15), JSON.stringify(await st())); await t.shot('tmp-shots/mock-2.png');
  await tap(622, 372); ok('tipped in', await until('s.bowl.length === 5'), JSON.stringify((await st()).bowl)); await t.sleep(500); await t.shot('tmp-shots/mock-3.png');
  await tap(932, 456); await t.sleep(700); await t.shot('tmp-shots/mock-4.png'); await tap(420, 480); await t.sleep(1300);
  await mouse('mousePressed', 740, 380); for (let i = 1; i < 90; i++) { await mouse('mouseMoved', 680 + Math.cos(i / 4) * 60, 380 + Math.sin(i / 4) * 50); await t.sleep(30); if (i === 60) await t.shot('tmp-shots/mock-5.png'); }
  await mouse('mouseReleased', 680, 380); ok('stirred', (await st()).stirred > 3, JSON.stringify(await st())); await t.sleep(300); await t.shot('tmp-shots/mock-6.png');
  await tap(760, 435); await t.sleep(1800); await t.shot('tmp-shots/mock-7.png'); ok('cake', await until('s.cake', 8)); await t.sleep(900); await t.shot('tmp-shots/mock-8.png');
  await tap(764, 350); ok('eaten', await until('!s.cake && s.beard > 0', 8)); await t.sleep(300); await t.shot('tmp-shots/mock-9.png');
  console.log(JSON.stringify(t.logs.filter(l => !/favicon/.test(l)).slice(0, 5)));
}
