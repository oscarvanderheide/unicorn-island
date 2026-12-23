// The mountain's monkeys, every drawing (game/monkeys.html): tmp-shots/monkeysheet.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1700, height: 1500, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/monkeys.html`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__ready')); i++) await t.sleep(300);
  console.log(JSON.stringify(await t.ev('window.__bad')));
  await t.shot('tmp-shots/monkeysheet.png');
  await t.ev('window.scrollTo(0, 1450)'); await t.sleep(300); await t.shot('tmp-shots/monkeysheet2.png');
}
