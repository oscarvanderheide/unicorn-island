// Flying in Safari's own engine (FLY=1 sh tests/tools/safari/run.sh "http://127.0.0.1:<port>/game/?set=regenboog&step=done&test" 60): off the ground,
// over the tent and the street, past the roller coaster, and down again right above the tent. Every second: how high, how many pictures, the slowest one.
(() => {
  if (window.__fly) return;
  window.__fly = true;
  const post = o => webkit.messageHandlers.log.postMessage(JSON.stringify(o)),
    wait = ms => new Promise(r => setTimeout(r, ms)),
    [OX, OZ] = [155.05, 53.53];
  addEventListener('error', e => post({ err: String(e.message) + ' ' + (e.filename || '') + ':' + e.lineno }));
  addEventListener('unhandledrejection', e => post({ err: 'rej ' + String(e.reason) }));
  let last = 0, n = 0, worst = 0, say = 'load';
  const raf = now => { if (last) worst = Math.max(worst, now - last); last = now; n++; requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  setInterval(() => { const g = window.__p && __p.info().girl; post({ say, at: g && [g[0] - OX, g[1] - OZ].map(v => +v.toFixed(1)), alt: g && +__p.ride().alt.toFixed(1), pictures: n, slowest: Math.round(worst) }); n = worst = 0; }, 1000);
  (async () => {
    while (!window.__p) await wait(200);
    await wait(5000);
    __p.hatched(); __p.gear({ wings: true, bell: true });
    __p.placeAt(-41.6 + OX, 8.2 + OZ); await wait(2500); __p.mount(); await wait(900);
    say = 'off'; __p.fly();
    for (const [name, x, z] of [['out of the tent', -41.6, 14], ['street', -3, 12], ['coaster', -20, -36], ['back over the tent', -41.6, 5]]) {
      say = name;
      for (let i = 0; i < 110; i++) { __p.flyTo(x + OX, z + OZ); const g = __p.info().girl; if (Math.hypot(g[0] - x - OX, g[1] - z - OZ) < 0.4) break; await wait(150); }
    }
    say = 'down'; __p.fly(); await wait(5000);
    const g = __p.info().girl;
    post({ landed: !__p.ride().fly, beside: Math.hypot(g[0] - OX + 41.6, g[1] - OZ - 4.9).toFixed(1) + ' from the middle of the tent (its cloth: 4.4)' });
  })();
})();
