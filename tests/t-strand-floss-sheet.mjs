// The floss drawn without the game (no island, no camera): each drawing of one swing to and fro, for both sisters, from in front.
// tmp-shots/party-floss.png; OUTFITS=1 also everything the stall sells, every hairstyle and look (tmp-shots/party-floss-wear.png), and
// whether anything sticks out over the edge of her card; DANCERS=1 the two at the bar (tmp-shots/party-dancers.png)
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`);
  await t.sleep(1200);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 560, deviceScaleFactor: 1.5, mobile: false });
  const setup = `const K = await import('./kids.js'), { FIGS } = await import('./figures.js'), { cutout } = await import('./cut.js');
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#e6d3a0;width:1440px;height:560px;position:relative;overflow:hidden';
    const card = (w, h, draw, x, y, k) => { const c = cutout(w, h, draw, null, 2); c.style.cssText = 'position:absolute;left:' + (x - (w * k) / 2) + 'px;top:' + (y - h * k) + 'px;width:' + w * k + 'px'; document.body.append(c); return c; };`;
  await t.ev(`(async () => { ${setup} ['anna', 'fenna'].forEach((who, r) => { for (let f = 0; f < K.FLOSS; f++) card(FIGS[who].w, FIGS[who].h, g => K.drawKid(g, who, { view: 'front', pose: 'floss', f }), (f + 0.5) * (1440 / K.FLOSS), 275 + r * 275, r ? 0.95 : 0.95); }); })()`);
  await t.sleep(200);
  await t.shot('tmp-shots/party-floss.png');
  if (process.env.OUTFITS) {
    const bad = await t.ev(`(async () => { ${setup} const bad = [], all = [];
      for (const [slot, ids] of Object.entries(K.WEAR)) for (const id of ids) all.push({ wear: { [slot]: id } });
      for (const style of K.STYLES) all.push({ look: { style } });
      all.push({ look: { body: 'jongen', style: 'kort' } }, { look: { body: 'jongen', style: 'kort' }, wear: { dress: 'jurkregenboog' } }, { look: { bril: true } });
      const cols = 16, step = Math.ceil(all.length / (cols * 4)) || 1;
      all.forEach((o, i) => { const who = i % 2 ? 'fenna' : 'anna'; if (i < cols * 4) card(FIGS[who].w, FIGS[who].h, g => K.drawKid(g, who, { ...o, view: 'front', pose: 'floss', f: [0, 2, 4, 6][i % 4] }), (i % cols + 0.5) * 90, 138 + Math.floor(i / cols) * 138, 0.48); });
      for (const who of ['anna', 'fenna']) for (const o of all) for (const f of [1, 2, 5, 6]) { const F = FIGS[who], c = cutout(F.w, F.h, g => K.drawKid(g, who, { ...o, view: 'front', pose: 'floss', f }), null, 1), d = c.getContext('2d').getImageData(0, 0, F.w, F.h).data;
        let e = 0; for (let y = 0; y < F.h; y++) e += d[y * F.w * 4 + 3] + d[(y * F.w + F.w - 1) * 4 + 3]; if (e) bad.push(who + ' ' + f + ' ' + JSON.stringify(o)); } return [all.length, bad]; })()`);
    console.log('looks, and over the edge of her card:', JSON.stringify(bad));
    await t.sleep(200);
    await t.shot('tmp-shots/party-floss-wear.png');
  }
  if (process.env.DANCERS) {
    await t.ev(`(async () => { ${setup} const { DANCERS } = await import('./beachclub.js'); Object.values(DANCERS).forEach((d, r) => { for (let f = 6; f < d.frames; f++) card(d.w, d.h, g => d.draw(g, f), (f - 5.5) * 180, 275 + r * 275, 0.78); }); })()`);
    await t.sleep(200);
    await t.shot('tmp-shots/party-dancers.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
