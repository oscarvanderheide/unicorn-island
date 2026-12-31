// ONLY=marter,schubdier,prieelvogel,faces ROOD=0 node cdp.mjs tests/sketches/sheets.mjs -> tmp-shots/treehouse-<name>.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1026, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/bubbles-none.html`);
  for (const n of (process.env.ONLY || 'marter,schubdier,prieelvogel').split(',')) {
    console.log(n, await t.ev(`(async () => { try {
      document.open(); document.write('<body style="margin:0;background:#2E2320"></body>'); document.close();
      const m = await import('/tests/sketches/animals.js'); const c = '${n}' === 'faces' ? m.faces() : m.sheet('${n}'); c.style.display = 'block'; document.body.append(c); return 'ok';
    } catch (e) { return 'ERR ' + e.stack; } })()`));
    await t.sleep(500);
    await t.shot(`tmp-shots/treehouse-${n}.png`);
  }
}
