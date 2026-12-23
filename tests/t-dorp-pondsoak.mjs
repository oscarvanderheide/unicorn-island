// A minute of random taps on everybody at the pond (SEED=n), then: is everybody idle again, and did nobody run into anybody?
export default async function (t) {
  const port = process.env.SERVE || 8765; let s = +(process.env.SEED || 1);
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`); await t.ev(`__p.placeAt(-20.6, 6.6)`); await t.sleep(2500);
  if (process.env.RAIN) await t.ev(`__p.rain(true, true)`);
  const who = ['eend1', 'eend1', 'eend2', 'eend2', 'riet', 'riet', 'eendje0', 'eendje1', 'eendje2', 'eendje3', 'visser'], said = [];
  if (process.env.TRACE) await t.ev(`{ const l = window.__tr = []; setInterval(() => { const a = __p.toy('eend1'), b = __p.toy('eend2'); if (Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) < 0.9) l.push([__p.clock().toFixed(1), a.mode, a.kind, ...a.at.map(v => v.toFixed(2)), b.mode, b.order, ...b.at.map(v => v.toFixed(2))].join(' ')); }, 200); }`);
  for (let i = 0; i < 26; i++) { const w = who[Math.floor(R() * who.length)]; said.push(w); await t.ev(w === 'riet' ? `__p.toyDo('riet', 'tap')` : `__p.tap('${w}')`); await t.sleep(300 + R() * 7500); }
  let ok = false; for (let i = 0; i < 300 && !ok; i++) { ok = await t.ev(`(s => s.mode === 'float' && !s.out && s.kids.every(k => k === 'home'))(__p.toy('eend2')) && __p.toy('eend1').mode === 'float' && !__p.toy('visser').mode`); if (!ok) await t.sleep(300); }
  if (process.env.TRACE) console.log((await t.ev('__tr')).slice(0, 40).join('\n'));
  console.log((ok ? 'ok   ' : 'FAIL ') + 'idle again', JSON.stringify(await t.ev(`[__p.toy('eend1'), __p.toy('eend2')]`)), said.join(' '));
}
