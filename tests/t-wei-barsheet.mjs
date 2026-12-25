// The sisters' poses at the tumble bar (kids.js `rek...`), each turned as it is seen there, the bar drawn as a dot:
// tmp-shots/barsheet.png.   node cdp.mjs tests/t-wei-barsheet.mjs
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/figures.html`);
  await t.sleep(1200);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 860, deviceScaleFactor: 1, mobile: false });
  await t.ev(`(async () => {
    const { cutout } = await import('./cut.js'), { drawKid, kidPoints, KID } = await import('./kids.js');
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#b9c46a';
    const cv = document.createElement('canvas'); cv.width = 1500; cv.height = 860; document.body.append(cv);
    const G = cv.getContext('2d'); G.font = '12px sans-serif';
    const LIST = [['up',0],['rekT0',0],['rekT1',0],['rekT2',0],['rekT3',0],['rekS0',0],['rekS2',.1],['rekF2',.6],['rekF4',1.2],['rekF6',2.2],['rekF6',3.14],['rekF6',4.4],['rekF3',5.5],['rekV0',1.35],['rekV1',1.35],['rekZ',0],['rekZ',-.7],['rekK1',-2],['rekK0',-3.5],['rekK1',-3.14],['rekK2',-2.7]];
    ['anna','fenna'].forEach((who, row) => LIST.forEach(([pose, lean], i) => {
      const h = who === 'anna' ? 240 : 276, k = cutout(200, h, g => drawKid(g, who, { view: 'side', pose }), null, 1.25), p = kidPoints(who, 'side', pose).bar || [102, 190];
      const X = 75 + (i % 11) * 135, Y = 100 + (row * 2 + Math.floor(i / 11)) * 215, s = .62;
      G.save(); G.translate(X, Y); G.rotate(lean); G.scale(s, s); G.drawImage(k, -p[0], -p[1], 200, h); G.restore();
      G.fillStyle = '#555c70'; G.beginPath(); G.arc(X, Y, 3.5, 0, 7); G.fill(); G.fillStyle = '#222'; G.fillText(pose + ' ' + lean, X - 25, Y + 108);
    }));
  })()`);
  await t.sleep(300);
  await t.shot('tmp-shots/barsheet.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
