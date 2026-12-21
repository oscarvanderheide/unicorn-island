// The animal sound board (game/animal-sounds.html): every sound loads, decodes and is not silent; a tap plays, a heart sticks.
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/animal-sounds.html`);
  await new Promise(r => setTimeout(r, 1500));
  console.log(await t.ev(`(async () => {
    const c = new OfflineAudioContext(1, 44100, 44100), out = [];
    for (const [a] of ANIMALS) for (const i of [1, 2]) for (const [k] of KINDS) {
      const b = await c.decodeAudioData((await load(a + '-' + i + '-' + k)).slice(0)), d = b.getChannelData(0);
      let p = 0; for (const x of d) p = Math.max(p, Math.abs(x));
      out.push(a + '-' + i + '-' + k + ' ' + b.duration.toFixed(2) + 's ' + p.toFixed(2) + (p < 0.1 || p > 1 ? ' BAD' : ''));
    }
    document.querySelectorAll('.play')[3].click();
    document.querySelectorAll('.heart')[3].click();
    await new Promise(r => setTimeout(r, 400));
    return out.join('\\n') + '\\nplaying: ' + document.querySelectorAll('.playing').length + ', ' + document.getElementById('list').textContent;
  })()`));
  for (const [n, width, height] of [['wide', 750, 313], ['tall', 390, 760]]) {
    await t.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    await new Promise(r => setTimeout(r, 400));
    await t.shot(`tmp-shots/animal-sounds-${n}.png`);
  }
}
