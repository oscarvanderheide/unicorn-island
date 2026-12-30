// The sketches of a game inside the witch's hut (tests/witchroom/sketch.js): ONLY=pot|wand|broom|mix -> tmp-shots/witch-<name>.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 431, deviceScaleFactor: 2, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/bubbles-none.html`);
  for (const n of (process.env.ONLY || 'pot,wand,broom').split(',')) {
    console.log(n, await t.ev(`(async () => { try {
      document.open(); document.write('<body style="margin:0;background:#222"></body>'); document.close();
      const { draw } = await import('/tests/witchroom/sketch.js'); const c = draw('${n}'); c.style.width = '750px'; c.style.display = 'block'; document.body.append(c); return 'ok';
    } catch (e) { return 'ERR ' + e.stack; } })()`));
    await t.sleep(600);
    await t.shot(`tmp-shots/witch-${n}.png`);
  }
}
