// A walk through the village's market garden, for the continuity watchdog: down the lane, along the flowers to the
// greenhouse and back, past the shed and round the flower lady, along the crates and the mud kitchen (she must not get stuck, nor be hidden for long).
//   SERVE=8811 PORT=9311 node cdp.mjs tests/t-dorp-gardenwalk.mjs      PART=1|2: half of it
const LEGS = {
  1: [
    [-1.9, 10.5],
    [-1.9, 14.9],
    [-1.85, 18.2],
    [-3.9, 21.65],
    [-9.0, 20.3],
    [-7.0, 18.6],
    [-1.4, 20.0]
  ],
  2: [
    [-1.4, 20.0],
    [3.6, 20.4],
    [1.6, 22.3],
    [-1.0, 21.8],
    [-1.9, 14.9],
    [2.9, 13.8],
    [-1.9, 12.4],
    [-6.0, 10.4],
    [-9.8, 8.7]
  ]
};
export default async function (t) {
  const port = process.env.SERVE || 8811;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test&px=.12&msaa=0&dof=0`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  for (const part of process.env.PART ? [process.env.PART] : [1, 2]) {
    const legs = LEGS[part];
    await t.ev(`__p.placeAt(${legs[0]})`);
    await t.sleep(1500);
    for (const [x, z] of legs.slice(1)) {
      await t.ev(`__p.walkTo(${x}, ${z})`);
      let d = 9;
      for (let i = 0; i < 60 && d > 0.45; i++) {
        await t.sleep(200);
        const [gx, gz] = await t.ev('__p.info().girl');
        d = Math.hypot(gx - x, gz - z);
      }
      console.log(d <= 0.45 ? 'ok  ' : 'FAIL', 'to', x, z, d.toFixed(2));
    }
  }
}
