// The lagoon's seals on their sheet (game/seals.html): every drawing, tmp-shots/seals-<who>.png.   Q='who=a&px=110' W=1300 H=900
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: +process.env.W || 1300, height: +process.env.H || 900, deviceScaleFactor: +process.env.D || 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/seals.html?${process.env.Q || 'who=a'}`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__ready')); i++) await t.sleep(250);
  await t.sleep(300);
  await t.shot(`tmp-shots/${process.env.OUT || 'seals'}.png`);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
