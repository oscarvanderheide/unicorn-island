// The little sea map in the boat (game/seamap.js), a phone lying down: at sea on the way to the castle, and gone
// when the star is not hers yet.
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const point = async name => {
    await t.go(`http://127.0.0.1:${port}/game/?test`);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    console.log(name, await t.ev(`__p.storyPoint(${JSON.stringify(name)})`));
    await t.sleep(1500);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(9000);
  };
  const say = async () =>
    console.log(JSON.stringify(await t.ev(`({ map: document.getElementById('seamap')?.style.opacity ?? null, boat: __p.toy('boot').boat, mode: __p.toy('boot').mode, cine: __p.toy('boot').cine, cinema: document.body.className })`)));
  await point('By boat to the castle: on the way');
  await t.ev(`['devbar','points'].forEach(i => { const e = document.getElementById(i); if (e) e.style.display = 'none'; })`);
  await say();
  await t.shot('tmp-shots/seamap-castle.png');
  await t.ev(`document.getElementById('sky').click()`);
  await t.sleep(9000);
  await t.shot('tmp-shots/seamap-evening.png');
  // (the same boat trip with the star not hers yet: the map goes)
  await t.ev(`__p.gear({ star: 'cake' })`);
  await t.sleep(4000);
  await say();
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
