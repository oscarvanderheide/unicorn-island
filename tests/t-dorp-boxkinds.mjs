// Every kind of flower in every window box on the square, close up in the ordinary shots (Oscar, 2026-12-23: "sometimes part
// of the flower is shown in front of it"). One sheet per house: tmp-shots/kinds-<house>.jpg
//   HOUSES=raam,oma node cdp.mjs tests/t-dorp-boxkinds.mjs
import fs from 'node:fs';
export default async function (t) {
  const port = process.env.SERVE || 8811;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 3, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 200 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(3000);
  const kinds = await t.ev("import('/game/cardfield.js').then(m => [...m.HOLDS.keys()])");
  kinds.push('eigen|1.3.0.100|0');
  console.log(kinds.length, 'kinds', kinds.join(' '));
  // (where she stands to look: before the door)
  const AT = { raam: [-0.4, -1.6], muzikant: [3.0, -3.0], post: [4.4, -1.8], oma: [6.4, 0.6] };
  for (const key of (process.env.HOUSES || 'raam,muzikant,post,oma').split(',')) {
    await t.ev(`__p.placeAt(${AT[key]})`);
    await t.sleep(5000);
    await t.ev(`(window.__sheet = document.createElement('canvas'), window.__n = 0, 1)`);
    for (let i = 0; i < kinds.length; i += 3) {
      const three = [0, 1, 2].map(k => [kinds[(i + k) % kinds.length], 0]);
      await t.ev(`(__p.call('bloemenvrouw', 'fill', '${key}', ${JSON.stringify(three)}), 1)`);
      await t.sleep(2600);
      await t.ev(`new Promise(done => requestAnimationFrame(() => {
        const cv = document.querySelector('canvas'), r = cv.getBoundingClientRect(), k = cv.width / r.width,
          [x, y] = __p.point(...__p.toy('bloemenvrouw').hangs['${key}']), W = 190, H = 170, sh = window.__sheet, n = window.__n++;
        if (!n) { sh.width = W * 2 * 5; sh.height = H * 2 * ${Math.ceil(Math.ceil(kinds.length / 3) / 5)}; }
        sh.getContext('2d').drawImage(cv, (x - 80) * k, (y - 125) * k, W * k, H * k, (n % 5) * W * 2, Math.floor(n / 5) * H * 2, W * 2, H * 2);
        done(1);
      }))`);
    }
    const url = await t.ev("window.__sheet.toDataURL('image/jpeg', 0.9)");
    fs.writeFileSync(`tmp-shots/kinds-${key}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    console.log('sheet', key);
  }
}
