// The gnomes' tower from close by, picture by picture in slow motion: is the right thing in front? (gnometower.js)
// ORDER=0123 who goes up in turn (0 the biggest), FROM=-3 how far beside the tower she stands (the camera goes with her),
// PART=up,hello,fall,back what to look at. PICS=1500 ... -> tmp-shots/tower-<ORDER>-<FROM>-<part>.png
export default async function (t) {
  const { ORDER = '0123', FROM = '0', PART = 'up,hello,fall,back' } = process.env,
    parts = PART.split(','),
    T = "__p.toy('kabouters')",
    st = () => t.ev(T),
    until = async (what, s) => {
      for (let i = 0; i < s * 20; i++) {
        if (await t.ev(what)) return true;
        await t.sleep(50);
      }
      console.log('FAIL never:', what);
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 3, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=bos`);
  await until(`!!window.__p && !!${T}`, 20);
  await t.sleep(800);
  const s0 = await st();
  await t.ev(`__p.placeAt(${s0.at[0] + Number(FROM)}, ${s0.at[1] + 1.9})`);
  await t.sleep(2200);
  await t.shot('tmp-shots/tower-place.png');
  const sheets = {};
  const take = async (part, label) => {
    const s = await st(),
      [x, y] = await t.ev(`__p.screenOf(${s.at[0]}, 0.55, ${s.at[1]})`),
      r = await t.send('Page.captureScreenshot', { format: 'png', clip: { x: x - 80, y: y - 66, width: 160, height: 116, scale: 1 } });
    (sheets[part] ||= []).push([r.result.data, `${label} ${s.mode} ${s.up} up`]);
  };
  const tap = async i => {
    const d = s0.doors[i],
      [x, y] = await t.ev(`__p.point(${d[0]}, 0.12, ${d[1] + 0.3})`);
    await t.click(x, y);
  };
  const film = async (part, n, stop) => {
    for (let i = 0; i < n && !(await t.ev(stop)); i++) await take(part, i);
  };
  await t.ev('__p.speed(3)');
  for (const [n, c] of [...ORDER].entries()) {
    await tap(+c);
    if (parts.includes('up') && n) {
      await until(`${T}.does.includes('climb') || ${T}.up === ${n + 1}`, 12);
      await t.ev('__p.speed(0.1)');
      await film('up', 8, `${T}.up === ${n + 1}`);
      await take('up', 'landed');
      await t.ev('__p.speed(3)');
    }
    if (!(await until(`${T}.up === ${n + 1} || ${T}.mode === 'fall'`, 12))) break;
  }
  await until(`${T}.mode === 'hello' || ${T}.mode === 'fall'`, 8);
  await t.ev('__p.speed(0.3)');
  if (parts.includes('hello')) await film('hello', 8, `${T}.mode === 'fall'`);
  await t.ev('__p.speed(1)');
  await until(`${T}.mode === 'fall'`, 12);
  await t.ev('__p.speed(0.25)');
  if (parts.includes('fall')) await film('fall', 40, `${T}.mode !== 'fall'`);
  await until(`${T}.mode === 'home'`, 20);
  if (parts.includes('back')) await film('back', 12, `${T}.mode !== 'home'`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1150, deviceScaleFactor: 1, mobile: false });
  for (const part in sheets) {
    // (twenty at most on a sheet, spread over the whole)
    const all = sheets[part],
      some = all.length > 28 ? all.filter((_, i) => i % Math.ceil(all.length / 28) === 0) : all;
    await t.ev(`document.body.innerHTML = '<div id=q style="position:fixed;inset:0;background:#fff;z-index:9;font:12px sans-serif"></div>'`);
    for (const [d, l] of some)
      await t.ev(`document.getElementById('q').insertAdjacentHTML('beforeend', '<div style="display:inline-block;width:208px;margin:2px"><img style="width:208px;display:block" src="data:image/png;base64,${d}">${l}</div>')`);
    await t.sleep(300);
    await t.shot(`tmp-shots/tower-${ORDER}-${FROM}-${part}.png`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
