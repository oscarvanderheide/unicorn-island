// Every drawing of a shop's keeper side by side.   ROOD=0 FILE=inchworm.js SPEC=WORM COLS=8 node cdp.mjs tests/shops/keeper.mjs -> tmp-shots/keeper.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/animals.html`); await t.sleep(1500);
  await t.ev(`(async () => {
    const M = await import('/game/${process.env.FILE}'), { cutout } = await import('/game/cut.js'), { PAPER } = await import('/game/kit.js'), Q = M['${process.env.SPEC}'];
    document.body.innerHTML = '<div id=k style="position:fixed;inset:0;background:#b98b60;display:grid;grid-template-columns:repeat(${process.env.COLS || 8},1fr);align-items:end;z-index:9999"></div>';
    for (let f = 0; f < (Q.frames || 1); f++) { const c = cutout(Q.w, Q.h, g => Q.draw(g, f), PAPER, 2); c.style.width = '100%'; document.getElementById('k').append(c); }
  })()`);
  await t.sleep(500); await t.shot('tmp-shots/keeper.png');
}
