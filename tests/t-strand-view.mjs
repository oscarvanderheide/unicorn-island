// Stills on the way over the dune, both shapes. YAWS=2.1,2.3 tries looks from the first top. ONLY=top
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 850, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy("schep")')); i++) await t.sleep(300);
  const L = await t.ev(`__p.places('strand')`), [ox, oz] = [L.north[0], L.square[1] + 1.3];
  const spots = { foot: [-13.8, -7.4], climb: [-16.4, -6.5], last: [-18.3, -6.5], top: [-19.9, -6.5], jetty: [-19, -12.25], mid: [-16.4, -12.25], rod: [-15.4, -12.4], crest: [-19.9, -4.4], down: [-16.8, -1.7] };
  const only = process.env.ONLY?.split(','), yaws = (process.env.YAWS || '').split(',').filter(Boolean);
  for (const [name, [x, z]] of Object.entries(spots)) {
    if (only && !only.includes(name)) continue;
    await t.ev(`__p.placeAt(${x + ox + 0.4}, ${z + oz})`);
    await t.sleep(400);
    await t.ev(`__p.walkTo(${x + ox}, ${z + oz})`);
    for (const y of yaws.length ? yaws : [null]) {
      if (y) await t.ev(`window.__seaYaw = ${y}`);
      for (const [sh, w, h] of [['laptop', 1200, 850], ['phone', 750, 313]]) {
        await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
        await t.sleep(4500);
        await t.shot(`tmp-shots/view-${name}${y ? '-' + y : ''}-${sh}.png`);
      }
    }
  }
}
