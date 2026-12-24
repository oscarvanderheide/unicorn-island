// Stills on the way over the dune, both shapes. YAWS=2.1,2.3 tries looks from the first top. ONLY=top
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 850, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy("schep")')); i++) await t.sleep(300);
  const L = await t.ev(`__p.places('strand')`), [ox, oz] = [L.north[0], L.square[1] + 1.3];
  const spots = { mid: [-16.4, -12.25], jetty: [-20, -12.25], fisher: [-27.2, -12.25], foot: [-24.5, -11], climb: [-24.5, -7], last: [-24.5, -4], top: [-24.5, -1.7], crest: [-19.2, -1.7], down: [-15.8, -1.7] };
  const only = process.env.ONLY?.split(','), yaws = (process.env.YAWS || '').split(',').filter(Boolean);
  for (const [name, [x, z]] of Object.entries(spots)) {
    if (only && !only.includes(name)) continue;
    await t.ev(`__p.placeAt(${x + ox}, ${z + oz - (name === 'down' ? 0 : 0.35)})`);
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
