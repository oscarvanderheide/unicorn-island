// The beach from straight above, north up, without grid or labels, and where the picture lies in the set's measure (for a
// map Oscar can point on).   node cdp.mjs tests/t-strand-plainmap.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test&dof=0`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy("schep")')); i++) await t.sleep(300);
  await t.sleep(1500);
  await t.ev('__p.map(true)');
  await t.sleep(600);
  await t.ev(`{ const cv = document.querySelector('canvas'); for (const el of document.body.querySelectorAll('*')) if (el !== cv && !el.contains(cv)) el.style.visibility = 'hidden'; }`);
  const M = await t.ev('__p.map(true)'), L = await t.ev(`__p.places('strand')`);
  await t.sleep(800);
  await t.shot('tmp-shots/plainmap.png');
  console.log('VIEW', JSON.stringify(M.view), 'ORIGIN', JSON.stringify([L.north[0], L.square[1] + 1.3]));
}
