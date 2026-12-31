// The ideas of forest-ideas.js on both girls, a row each.   ROOD=0 node cdp.mjs tests/shops/ideas.mjs -> tmp-shots/ideas.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 560, deviceScaleFactor: 1.5, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/bubbles-none.html`);
  console.log(await t.ev(`(async () => { try {
    const { cutout, paperCanvas } = await import('/game/cut.js'), I = await import('/tests/shops/forest-ideas.js'), grain = paperCanvas(512, 7);
    let src = await (await fetch('/game/kids.js')).text();
    const swap = (a, b) => { if (!src.includes(a)) throw new Error('not in kids.js: ' + a); src = src.replace(a, b); };
    swap('  ...FOREST_SUITS\\n', '  ...FOREST_SUITS, ...IDEA_SUITS\\n');
    swap('...FOREST_DRESSES }', '...FOREST_DRESSES, ...IDEA_DRESSES }'); swap('...FOREST_HATS }', '...FOREST_HATS, ...IDEA_HATS }');
    swap('  bladerjurk: FOREST_DRESSES.bladerjurk.cols', '  bladerjurk: FOREST_DRESSES.bladerjurk.cols, toadstool: IDEA_DRESSES.toadstool.cols, gnome: IDEA_DRESSES.gnome.cols');
    src = "import { IDEA_SUITS, IDEA_DRESSES, IDEA_HATS } from '" + location.origin + "/tests/shops/forest-ideas.js';\\n" + src.replace(/from '\\.\\//g, "from '" + location.origin + "/game/");
    const K = await import(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    document.open(); document.write('<body style="margin:14px;background:#b9cf98;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;font:800 34px ui-rounded,system-ui;color:#5b4a3a"></body>'); document.close();
    ['toadstool', 'gnome', 'ladybird', 'bear'].forEach((id, i) => {
      const box = document.createElement('div'); box.style.cssText = 'background:#dfe8c4;border-radius:20px;padding:10px;text-align:center';
      box.append(String(i + 1), document.createElement('br')); document.body.append(box);
      for (const [who, view] of [['anna', 'front'], ['fenna', 'front'], ['anna', 'side'], ['fenna', 'back']]) {
        const c = cutout(200, 276, g => K.drawKid(g, who, { view, wear: { dress: id } }), grain, 1.6); c.style.width = '126px'; box.append(c); }
      const c = cutout(120, 120, g => K.drawWearIcon(g, id), grain, 1.6); c.style.cssText = 'width:96px;display:block;margin:0 auto'; box.append(c);
    });
    return 'ok'; } catch (e) { return 'ERR ' + e.stack; } })()`));
  await t.sleep(300);
  await t.shot('tmp-shots/ideas.png');
}
