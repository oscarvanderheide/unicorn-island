// Look: the title folding itself (game/title.js), without the game behind it, stepped by hand. Stills: tmp-shots/f-000.png ...
//   N=12 WI=390 HE=844 DPR=2 node cdp.mjs tests/t-paper-title.mjs
import fs from 'node:fs';
export default async function (t) {
  const { N = 12, WI = 750, HE = 313, DPR = 1, SERVE = 8765 } = process.env;
  await t.send('Emulation.setDeviceMetricsOverride', { width: +WI, height: +HE, deviceScaleFactor: +DPR, mobile: true });
  await t.send('Network.enable');
  await t.send('Network.setBlockedURLs', { urls: ['*paper.js*', '*music.js*', '*devbar.js*'] });
  await t.go(`http://127.0.0.1:${SERVE}/game/`);
  const s = await t.ev(`(window.__a = document.querySelector('.op-title').anims, __a.forEach(a => a.pause()), +document.getElementById('opening').dataset.folded)`);
  console.log('folded in', s, 'ms,', await t.ev('__a.length'), 'folds');
  for (let i = 0; i < +N; i++) {
    await t.ev(`(__a.forEach(a => (a.currentTime = ${(i / (N - 1)) * s})), 1)`);
    const r = await t.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`tmp-shots/f-${String(i).padStart(3, '0')}.png`, Buffer.from(r.result.data, 'base64'));
  }
}
