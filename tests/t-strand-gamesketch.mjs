// The sketches of a game on the beach (tests/beachgame/sketch.js): ONLY=hair|sand|shadow -> tmp-shots/beachgame-<name>.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 437, deviceScaleFactor: 2, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/bubbles-none.html`);
  for (const n of (process.env.ONLY || 'hair,sand,shadow').split(',')) {
    console.log(n, await t.ev(`(async () => { try {
      document.open(); document.write('<body style="margin:0;background:#222"></body>'); document.close();
      const { draw } = await import('/tests/beachgame/sketch.js'); const c = draw('${n}'); c.style.width = '750px'; c.style.display = 'block'; document.body.append(c); return 'ok';
    } catch (e) { return 'ERR ' + e.stack; } })()`));
    await t.sleep(600);
    await t.shot(`tmp-shots/beachgame-${n}.png`);
  }
}
