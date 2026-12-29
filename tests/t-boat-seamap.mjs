// The little sea map in the boat (game/seamap.js), a phone lying down: at sea by day; then in the evening, with the palm island and the castle
// visited; and gone when the star is not hers yet.
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const ready = async () => {
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  };
  const say = async w =>
    console.log(
      w,
      JSON.stringify(
        await t.ev(
          `({ map: document.getElementById('seamap')?.style.opacity ?? null, been: __p.gear().been, boat: __p.toy('boot').boat, mode: __p.toy('boot').mode, cine: __p.toy('boot').cine })`
        )
      )
    );
  // ONLY=been: standing on the palm island is what puts it in the save
  if (process.env.ONLY === 'been') {
    await t.go(`http://127.0.0.1:${port}/game/?set=palm&dof=0`);
    await ready();
    await t.sleep(3000);
    console.log('on the palm island', JSON.stringify(await t.ev(`({ set: __p.info().set, been: __p.gear().been })`)));
    return;
  }
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  await ready();
  await t.ev(`__p.storyPoint('By boat to the castle: the feather, on to the witch')`);
  await t.sleep(1500);
  await ready();
  await t.sleep(5000);
  await t.ev(`['devbar', 'points'].forEach(i => { const e = document.getElementById(i); if (e) e.style.display = 'none'; })`);
  await say('day');
  await t.shot('tmp-shots/seamap-day.png');
  await t.ev(`__p.gear({ star: 'cake' })`);
  await t.sleep(3000);
  await say('no star');
  await t.ev(`__p.gear({ star: 'worn', been: ['palm', 'kasteel'] })`);
  await t.ev(`document.getElementById('sky').click()`);
  await t.sleep(7000);
  await say("evening");
  await t.shot('tmp-shots/seamap-evening.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
