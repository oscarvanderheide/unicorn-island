// Which foal is who (kindsOf, game/pen.js): fourteen rounds one after the other, the herd trimmed to twelve as the game does. No
// foal ever changes, no two of the five that are shown are alike.
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`); await t.sleep(800);
  console.log(JSON.stringify(await t.ev(`(async () => { const { kindsOf } = await import('./pen.js'); let herd = [], bad = [], was = new Map(); for (let n = 0; n < 14; n++) { herd = [...herd, n].slice(-12); const s = herd.slice(-5), k = kindsOf(s); if (new Set(k).size !== k.length) bad.push('two alike ' + s); s.forEach((r, i) => { if (was.has(r) && was.get(r) !== k[i]) bad.push('changed ' + r); was.set(r, k[i]); }); } return { ok: !bad.length, bad, last: [...was] }; })()`)));
}
