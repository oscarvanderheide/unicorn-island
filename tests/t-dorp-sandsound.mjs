// The playground's two children are heard only from close by (sandkids.js): at three distances from the heap, how loud
// their sounds are over a stretch of digging, by the volume each sound is started with.
//   SERVE=8840 PORT=9441 node cdp.mjs tests/t-dorp-sandsound.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 120 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  // every sound of the children passes through S.sfx: note each with its volume
  await t.ev(`(() => { const s = __p.dbg.sfx; window.__heard = [];
    for (const n of ['thud', 'rustle', 'swish', 'hello', 'bonk', 'bleep', 'giggle', 'yip']) { const was = s[n]; s[n] = v => { __heard.push([n, v ?? 'full ' + (${!!process.env.STACK} ? new Error().stack.split('\\n').slice(2, 5).map(q => q.replace(/.*\\/game\\//, '')).join(' < ') : '')]); return was(v); }; } })()`);
  const [x, z] = await t.ev(`(f => [f.x, f.z])(__p.dbg.figures.find(f => f.name === 'zandkind1'))`);
  for (const d of process.env.AT ? process.env.AT.split(',').map(Number) : [1.5, 4, 8, 14, 30]) {
    await t.ev(`__p.placeAt(${x} + ${d}, ${z} + 0.9)`);
    await t.sleep(1500);
    const p0 = await t.ev(`__heard.length = 0, __p.toy('zandkinderen').pats`);
    // (JOKES=1: both children at it, tapped from wherever she is)
    if (process.env.JOKES) await t.ev(`__p.tap('zandkind1'), __p.tap('zandkind2')`);
    await t.sleep(process.env.JOKES ? 16000 : 9000);
    console.log(d, 'steps off:', JSON.stringify(await t.ev('__heard')), 'pats', p0, '->', await t.ev(`__p.toy('zandkinderen').pats`));
  }
}
