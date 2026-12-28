// Any poses of the two girls close up, from every side, on one sheet: for a new drawing, before it goes into the game.
//   POSES=gil0,gil1 STYLES=staart,twee node cdp.mjs tests/tools/kid-sheet.mjs      -> tmp-shots/kid-sheet.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 760, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/bubbles-none.html`);
  const poses = (process.env.POSES || 'gil0,gil1,waai0,waai1').split(','),
    styles = (process.env.STYLES || '').split(',');
  const bad = await t.ev(`(async () => {
    document.open(); document.write('<body style="margin:0;background:#4a5590;display:flex;flex-wrap:wrap;align-content:flex-start"></body>'); document.close();
    const { FIGS, cutout, paperCanvas, drawKid } = await import('/game/figures.js'), grain = paperCanvas(256, 7, 400), bad = [];
    for (const who of ['anna', 'fenna']) for (const style of ${JSON.stringify(styles)}) for (const view of ['side', 'front', 'back']) for (const pose of ${JSON.stringify(poses)}) {
      const f = FIGS[who], c = cutout(f.w, f.h, g => drawKid(g, who, { view, pose, look: style ? { style } : undefined }), grain, 1),
        d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let x = 0; x < c.width; x++) if (d[x * 4 + 3] > 10) { bad.push(who + ' ' + view + ' ' + pose + ' ' + style + ' touches the top'); break; }
      c.style.width = '88px'; document.body.append(c);
    }
    return JSON.stringify(bad);
  })()`);
  console.log('cut off:', bad);
  await t.sleep(300);
  await t.shot('tmp-shots/kid-sheet.png');
}
