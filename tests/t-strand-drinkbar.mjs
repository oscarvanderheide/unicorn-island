// The beach bar's blender by itself (game/drinkbar.html), with real touches. The page's clock is turned by hand, so a movement can be looked at
// frame by frame. ONLY=strip: how a piece flies in, every 1/15 s (tmp-shots/strip-*.png). ONLY=stick: the same for a straw and an umbrella, one after
// the other, and back when the button is pushed (stick-*.png). ONLY=go: fill, whirl, too much, ready (drink-*.png)
export default async function (t) {
  const only = process.env.ONLY || 'strip,stick,go';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Page.addScriptToEvaluateOnNewDocument', { source: `{ let now = 1000, q = []; performance.now = () => now; window.requestAnimationFrame = f => q.push(f);
    window.__run = ms => { for (let i = 0; i < ms / 16.667; i++) { now += 16.667; const l = q; q = []; for (const f of l) f(now); } }; }` });
  const js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`)),
    run = ms => t.ev(`__run(${ms})`),
    at = (x, y) => js(`__bar.at(${x}, ${y})`),
    shot = n => t.shot(`tmp-shots/${n}.png`),
    say = async n => console.log(n, JSON.stringify({ ...(await js('__bar.state()')), lie: undefined })),
    touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }),
    press = async (x, y) => touch('touchStart', await at(x, y)),
    tap = async (x, y) => (await press(x, y), await touch('touchEnd')),
    F = [[-404, 300], [-306, 265], [-218, 285], [-134, 305]], KNOB = [0, 295],
    open = async () => { await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/drinkbar.html`); for (let i = 0; i < 40 && !(await t.ev('!!window.__bar')); i++) await t.sleep(200); await t.sleep(400); await run(100); };
  if (only.includes('strip')) {
    await open();
    let n = 10;
    await tap(...F[0]);
    for (let i = 0; i < 16; i++) { await run(66); await shot('strip-' + n++); }
    for (const i of [1, 2, 3, 0]) { await tap(...F[i]); await run(250); }
    for (let i = 0; i < 8; i++) { await run(66); await shot('strip-' + n++); }
  }
  if (only.includes('stick')) {
    await open();
    await tap(192, 270); await run(190); await shot('stick-early'); await run(600);
    for (let i = 0; i < 8; i++) { await tap(...F[(i * 3) % 4 % 2 ? 1 : 0]); await run(300); }
    await run(2500); await tap(...KNOB); await run(4200); await say('whirled');
    let n = 10;
    const strip = async k => { for (let i = 0; i < k; i++) { await run(83); await shot('stick-' + n++); } };
    await tap(192, 270); await strip(14);
    await tap(299, 270); await strip(18);
    await tap(192, 270); await run(2300); await say('the next straw'); await shot('stick-next');
    await tap(...KNOB); await strip(13); await run(3500); await say('whirled again'); await shot('stick-after');
    await tap(299, 270); await run(100); await t.click(...(await at(412, 226))); await run(1650); await shot('stick-lifted'); await run(900);
    console.log('ready after the umbrella came', await t.ev(`!document.getElementById('drinkbar')`)); await shot('stick-done');
  }
  if (only.includes('go')) {
    await open();
    await run(2600); await shot('drink-0');
    await tap(...KNOB); await run(200); await shot('drink-1-early'); await run(900); await say('the button too early');
    for (let i = 0; i < 7; i++) { await tap(...F[i % 4]); await run(330); }
    await run(1200); await say('seven'); await shot('drink-2-seven');
    await tap(...KNOB); await run(700); await say('still not');
    await tap(...F[3]); await run(1150); await say('eight, just in'); await run(1900); await say('eight'); await shot('drink-3-full');
    // (how far anything in the full glass still moves in a picture, lying there)
    let most = 0, was = (await js('__bar.state()')).lie;
    for (let i = 0; i < 30; i++) { await run(16); const now = (await js('__bar.state()')).lie; now.forEach((b, j) => (most = Math.max(most, Math.hypot(b[0] - was[j][0], b[1] - was[j][1]), 17 * Math.abs(b[2] - was[j][2])))); was = now; }
    console.log('moves while it lies:', most.toFixed(3));
    await tap(...F[0]); await run(600); await say('a ninth stays out');
    await tap(...KNOB); await run(500); await shot('drink-4-whirl'); await run(900); await shot('drink-5-whirl'); await run(2600); await say('one tap'); await shot('drink-6-once');
    await tap(192, 280); await run(1100); await tap(299, 280); await run(1300);
    await press(...KNOB); let n = 0; while ((await js('__bar.state().spin')) < 0.9 && n++ < 40) await run(50);
    while ((await js('__bar.state().spin')) > 0.9 && n++ < 400) await run(50);
    console.log('held until the pop:', n * 50, 'ms'); await run(250); await shot('drink-7-pop'); await touch('touchEnd'); await run(1700); await say('popped');
    await tap(...F[2]); await run(1500); await say('one more piece after it'); await shot('drink-8-after');
    await tap(...KNOB); await run(3500); await say('whirled again');
    await t.click(...(await at(412, 226))); await run(1400); console.log('ready', await t.ev(`!document.getElementById('drinkbar')`)); await shot('drink-9-done');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC|TypeError|ReferenceError/i.test(l)).slice(0, 4)));
}
