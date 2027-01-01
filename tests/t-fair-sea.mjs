// The sea beside the fair's boardwalk: the light a finger leaves in it, the ray, the fish, the hand that shows it, and the lanterns from the box.
//   ONLY=light,lanterns,day node cdp.mjs tests/t-fair-sea.mjs     -> tmp-shots/sea-<name>.png
const O = [155.05, 53.53];
export default async function (t) {
  const fs = await import('node:fs'),
    f = await (await import('./tools/finger.mjs')).finger(t),
    only = (process.env.ONLY || 'light,lanterns').split(','),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/sea-${n}.png`),
    sea = () => js(`__p.toy('zeelicht')`),
    lights = () => js(`__p.toy('lichtjes')`),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    at = (x, z, y = -0.42) => js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
  // (few moves: each waits for a picture, and at three times the speed the light is gone before a slow finger is round)
  const stroke = async pts => {
    await f.down(...pts[0]);
    for (const p of pts.slice(1)) await f.move(...p);
    await f.up();
  };
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  await t.ev(`__p.story('The fair: the star is hers, the sea is open')`);
  await t.sleep(4000);
  await t.ev(`(() => { const s = document.createElement('style'); s.textContent = '#devbar,#devfast{display:none!important}'; document.head.append(s); })()`);
  const walk = async (x, z) => (await t.ev(`__p.walkTo(${O[0] + x}, ${O[1] + z})`), await t.sleep(1800));
  await t.ev(`__p.placeAt(${O[0] - 56.6}, ${O[1] + 17.5})`);
  await walk(-57.3, 14.4);
  // the hand alone: in the game, and both girls' large beside each other
  if (only.includes('hand')) {
    for (let i = 0; i < 30 && !((await sea()).hand > 0); i++) await t.sleep(150);
    await t.sleep(250);
    await shot('hand');
    await t.ev(`Promise.all(['fair-sealight', 'kids', 'cut', 'kit'].map(f => import('/game/' + f + '.js'))).then(([h, k, c, q]) => {
      ['anna', 'fenna'].forEach((n, i) => {
        const m = c.cutout(120, 172, h.drawHand(k.KID[n]), q.PAPER, 2, 6);
        m.style.cssText = 'position:fixed;z-index:99;top:40px;width:170px;left:' + (20 + i * 190) + 'px';
        document.body.append(m);
      });
    })`);
    await t.sleep(300);
    await shot('hands');
  }
  if (only.includes('light')) {
    await shot('ray');
    console.log('     on coming', JSON.stringify(await sea()));
    for (let i = 0; i < 20 && !((await sea()).hand > 0); i++) await t.sleep(150);
    await t.sleep(350);
    await shot('hand');
    ok((await sea()).hand > 0, 'the hand shows it');
    const line = [];
    for (const [x, z] of [[-63.2, 15.2], [-62, 16.6], [-61, 15.6], [-61.6, 14.2], [-63, 13.6], [-64, 12.2], [-62.6, 11.4], [-60.8, 12.4]]) line.push(await at(x, z));
    await stroke(line);
    await shot('line');
    await t.sleep(900);
    await shot('chase');
    const s = await sea();
    ok(s.drew && s.flecks > 50, 'a line: ' + JSON.stringify(s));
    ok((await js('__p.info()')).girl[0] - O[0] > -58, 'she stays where she is');
    const ring = [];
    for (let i = 0; i <= 13; i++) ring.push(await at(-62 + Math.cos((i / 12) * 6.283) * 1.3, 14.4 + Math.sin((i / 12) * 6.283) * 1.3));
    await stroke(ring);
    let most = 0;
    for (let i = 0; i < 14; i++) {
      const n = (await sea()).fish;
      if (n > most) (most = n), await shot('fish');
      await t.sleep(50);
    }
    ok(most > 0, `a round: ${most} fish`);
  }
  if (only.includes('lanterns')) {
    // (the picture comes to rest first: where the box is on the screen is asked once)
    await t.sleep(2500);
    for (let i = 0; i < 4; i++) {
      const p = await at(-57.98, 15.7, 0.3);
      await f.tap(...p);
      if (!i) {
        const b = await js('__p.info()');
        console.log('     tapped', p.map(Math.round), 'she', JSON.stringify([b.girl, b.target, b.playing]));
        for (let k = 0; k < 25 && !(await lights()).busy; k++) await t.sleep(80);
      }
      if (!i) for (let k = 0; k < 3; k++) await t.sleep(230), await shot('hold' + k);
      for (let k = 0; k < 30; k++) {
        await t.sleep(150);
        const l = await lights();
        if (!l.busy && l.afloat > i) break;
      }
      await t.sleep(200);
    }
    console.log('     lanterns', JSON.stringify(await lights()));
    await t.sleep(1500);
    await shot('lanterns');
    await f.drag([await at(-60.4, 17), await at(-61.5, 15), await at(-62.5, 12.5)], 500);
    await t.sleep(400);
    await shot('pushed');
    // (and with the other girl)
    await t.ev(`document.querySelector('#who')?.click()`);
    await t.sleep(1500);
    await f.tap(...(await at(-57.98, 15.7, 0.3)));
    for (let k = 0; k < 16 && !(await lights()).busy; k++) await t.sleep(80);
    await t.sleep(300);
    await shot('other');
    await t.sleep(2500);
    const i = await js('__p.info()');
    ok(!i.playing, 'she is free; lanterns ' + JSON.stringify(await lights()));
  }
  if (only.includes('day')) {
    await t.ev(`document.querySelector('#sky').click()`);
    await t.sleep(1500);
    await stroke([await at(-63, 15), await at(-61.9, 14), await at(-61, 13), await at(-61.4, 12), await at(-62, 11)]);
    await shot('day');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
