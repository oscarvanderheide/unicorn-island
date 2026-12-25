// How the girls look in the water and with the snorkel on, close up: each sister in every direction, moving and still, on
// one sheet, tmp-shots/swimsheet-<part>.png. For the eye; the only check is how much of her stands out of the water.
//   (WEARS=pet,jurkstip: with those on)
//   ONLY=swim|mask|outfits (of mask: BANK=1 the pond's bank, DIVE=1 the dive) PICS=1200 node cdp.mjs tests/t-paper-swimsheet.mjs
import fs from 'node:fs';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY,
    O = [63.65, 33.53];
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const open = async q => {
    await t.go(`http://127.0.0.1:${port}/game/?test&${q}${process.env.WEARS ? `&wear=${process.env.WEARS}` : ''}`);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
  };
  let cells = [],
    head = false;
  const HER = `__p.dbg.figures.find(f => f.name === 'girl')`;
  const snap = async (label, wide = 110, up) => {
    const [x, y] = await t.ev(`${head ? '(v => __p.point(v.x, v.y - 0.2, v.z))(__p.dbg.handOf("top"))' : `(f => __p.point(f.g.position.x, f.g.position.y + 0.35, f.g.position.z))(${HER})`}`),
      h = wide * 0.75;
    const r = await t.send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: Math.max(0, x - wide / 2), y: Math.max(0, y - h * (up ?? 0.6)), width: wide, height: h, scale: 330 / wide }
    });
    cells.push([label, r.result.data]);
  };
  const sheet = async (name, cols) => {
    const html = cells.map(([l, d]) => `<div style="width:300px;font:15px sans-serif"><img src="data:image/png;base64,${d}" style="width:300px;display:block">${l}</div>`).join('');
    await t.send('Emulation.setDeviceMetricsOverride', { width: cols * 306, height: Math.ceil(cells.length / cols) * 250, deviceScaleFactor: 1, mobile: false });
    await t.ev(`document.documentElement.innerHTML = ${JSON.stringify(`<body style="margin:0;background:#fff;display:flex;flex-wrap:wrap;gap:6px">${html}</body>`)}`);
    await t.sleep(900);
    await t.shot(`tmp-shots/swimsheet-${name}.png`);
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    cells = [];
  };
  const keys = k => t.ev(`__p.keys(${JSON.stringify(k)})`);
  // the mask with every hairstyle, hat and outfit (the drawings alone, no world: a few seconds); LOOK=44 is the mask half on
  if (!only || only === 'outfits') {
    for (const who of ['anna', 'fenna']) {
      await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 2000, deviceScaleFactor: 1.5, mobile: false });
      await t.go(`http://127.0.0.1:${port}/game/looks.html?duik=${process.env.LOOK || 0}&who=${who}`);
      for (let i = 0; i < 80 && !(await t.ev('!!window.__ready')); i++) await t.sleep(250);
      console.log(who, 'off her card:', JSON.stringify(await t.ev('window.__bad')));
      await t.shot(`tmp-shots/mask-${who}.png`);
    }
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  }
  if (!only || only === 'swim') {
    for (const who of ['anna', 'fenna']) {
      await open(`set=strand&who=${who}`);
      const put = async (x, z) => { await keys([]); await t.ev(`__p.watch('excuse', 3); __p.placeAt(${x + O[0]}, ${z + O[1]})`); await t.sleep(1100); };
      for (const [k, name, x, z] of [[['a'], 'left', 1.5, 11.5], [['d'], 'right', -1.5, 11.5], [['s'], 'towards us', 0, 9.5], [['w'], 'away', 0, 13.5], [['a', 's'], 'left, towards us', 1.5, 9.5]]) {
        await put(x, z);
        await keys(k);
        await t.sleep(700);
        await snap(`${who}: ${name}`, 130);
      }
      await keys(['d']); await t.sleep(700); await keys(['a']); await t.sleep(120); await snap(`${who}: turning round`, 130);
      await put(0, 11.5); await snap(`${who}: still`);
      await keys(['a']); await t.sleep(1100); await snap(`${who}: with her unicorn`, 220);
      await keys([]); await t.ev('__p.mount()'); await t.sleep(900); await keys(['d']); await t.sleep(500); await snap(`${who}: riding`, 160); await keys([]);
    }
    await sheet('swim', 9);
  }
  if (!only || only === 'mask') {
    head = true;
    const dive = async who => {
      // under the bay
      await open(`set=vijverduik&who=${who}`);
      await t.sleep(1500); await keys(['d']); await t.sleep(700); await snap(`${who}: under the pond, right`, 110); await keys([]);
      await open(`set=duik&who=${who}`);
      await t.sleep(2000);
      for (const [k, name] of [[['s'], 'down'], [['d'], 'right'], [['a'], 'left'], [['w'], 'up']]) {
        await keys(k); await t.sleep(700); await snap(`${who}: under the bay, ${name}`, 110);
      }
      await keys([]);
    };
    for (const who of ['anna', 'fenna']) {
      if (process.env.DIVE) { await dive(who); continue; }
      // on the pond's bank: the mask comes down, she stands, she leaps
      await open(`set=dorp&who=${who}`);
      await t.ev(`__p.gear({ snorkel: true, crown: true })`);
      const [sx, sz] = await t.ev(`(() => { const s = __p.toy('eend1').at; return [s[0] + 2.6, s[1] + 2.4]; })()`);
      await t.ev(`__p.watch('excuse', 3); __p.placeAt(${sx}, ${sz})`); await t.sleep(900);
      await t.ev(`__p.tap('vijverduik')`);
      for (let i = 0; i < 200 && !(await t.ev(`__p.toy('vijver').diving`)); i++) await t.sleep(50);
      const pond = `${who}: `;
      head = false;
      for (let i = 0; i < 5; i++) { await snap(`${pond}on the bank, ${i}`, 220); await t.sleep(130); }
      head = true;
      if (process.env.BANK) continue;
      // the meadow's tarn: she swims with it on
      await open(`set=wei&who=${who}`);
      await t.ev(`__p.gear({ snorkel: true })`);
      await t.ev(`(o => { __p.watch('excuse', 3); __p.placeAt(o.x - 0.9, o.z); })(__p.dbg.figures.find(f => f.name === 'otter'))`);
      await t.sleep(900);
      for (const v of ['side', 'front', 'back']) { await t.ev(`__p.face('${v}')`); await t.sleep(400); await snap(`${who}: in the tarn, ${v}`, 90); }
      await dive(who);
    }
    await sheet('mask', process.env.DIVE ? 5 : 7);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
