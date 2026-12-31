// The second ledge close by, without buttons, for the sketch of the cave's mouth: tmp-shots/spot-clean.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 4, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=wei`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
  await t.sleep(3500);
  for (let i = 0; i < 80 && !(await t.ev(`!!window.__p && __p.info().set === 'wei'`)); i++) await t.sleep(250);
  await t.sleep(3000);
  await t.ev(`__p.placeAt(${58.2 + 44.15}, ${-10.9 + 1.53})`);
  await t.sleep(4000);
  await t.ev(`[...document.body.querySelectorAll('*')].forEach(e => { if (!e.querySelector('canvas') && e.tagName !== 'CANVAS') e.style.visibility = 'hidden'; })`);
  await t.sleep(300);
  await t.shot('tmp-shots/spot-clean.png');
}
