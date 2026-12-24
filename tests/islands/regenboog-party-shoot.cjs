// node tests/islands/regenboog-party-shoot.cjs <port of serve.py> <out dir> [pic ...]
const { chromium } = require('playwright');
(async () => {
  const [port, out, ...pics] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 500))); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  for (const n of pics) {
    await p.goto(`http://127.0.0.1:${port}/tests/islands/regenboog-party.html?pic=${n}`);
    await p.waitForFunction('window.ready', null, { timeout: 40000 }).catch(() => console.log('not ready', n));
    const d = await p.evaluate(() => document.querySelector('canvas')?.toDataURL('image/jpeg', 0.9));
    if (d) require('fs').writeFileSync(`${out}/${n}.jpg`, Buffer.from(d.split(',')[1], 'base64')); console.log(n);
  }
  await b.close();
})();
