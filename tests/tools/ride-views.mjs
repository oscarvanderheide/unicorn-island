// Stills of the ride from chosen places, all in one picture: to find a camera. Nothing moves in them.
//   VIEWS='[[96,1.2,13,0.3],[108,-1.2,16,0.4,0,1,2]]' node cdp.mjs tests/tools/ride-views.mjs
//   each: [steps along the loop, turned, how wide, how high, dx, dy, dz]. OUT=<name>: tmp-shots/<name>-<i>.png
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: the boat on its rails')`);
  await t.sleep(2500);
  await ready();
  const g = (await js('__p.info()')).girl,
    at = await js(`__p.screenOf(${g[0] - 1.6}, 1.0, ${g[1] - 1.2})`);
  await t.click(at[0], at[1]);
  for (let i = 0; i < 40 && (await js(`__p.toy('achtbaan')`)).ph !== 'round'; i++) await t.sleep(200);
  await t.ev(`__p.watch('excuse', 60)`);
  let i = 0;
  for (const v of JSON.parse(process.env.VIEWS)) {
    await t.ev(`__p.toyDo('achtbaan', 'still', ${v.join(',')})`);
    await t.sleep(1500);
    await t.shot(`tmp-shots/${process.env.OUT || 'view'}-${i++}.png`);
  }
}
