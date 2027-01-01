(() => {
  if (window.__probe) return;
  const T0 = performance.now(), P = window.__probe = { tex: 0, texN: 0, buf: 0, rb: 0, cvMade: 0, cvMadeMB: 0, long: 0, worst: 0, frames: 0, phase: 'load' };
  const post = o => { try { webkit.messageHandlers.log.postMessage(JSON.stringify(o)); } catch (e) { (window.__plog = window.__plog || []).push(o); } };
  addEventListener('error', e => post({ err: String(e.message) + ' ' + (e.filename || '') + ':' + e.lineno }));
  addEventListener('unhandledrejection', e => post({ err: 'rej ' + String(e.reason) }));
  // live 2d canvases: held weakly, with their size read when we look
  const refs = [];
  const ce = Document.prototype.createElement;
  Document.prototype.createElement = function (n, ...a) { const el = ce.call(this, n, ...a); if (String(n).toLowerCase() === 'canvas') { P.cvMade++; refs.push(new WeakRef(el)); } return el; };
  P.canvases = () => { let n = 0, b = 0; for (let i = refs.length - 1; i >= 0; i--) { const c = refs[i].deref(); if (!c) { refs.splice(i, 1); continue; } n++; b += c.width * c.height * 4; } return [n, b / 1048576]; };
  // graphics memory
  const G = WebGL2RenderingContext.prototype, bound = new Map(), size = new Map(), bbound = new Map(), bsize = new Map(); let unit = 0, rbNow = null; const rbs = new Map();
  const wrap = (n, f) => { const o = G[n]; G[n] = function (...a) { f.apply(this, a); return o.apply(this, a); }; };
  const bpp = f => ({ 0x881A: 8, 0x8814: 16, 0x81A6: 4, 0x8229: 1, 0x88F0: 4, 0x8CAC: 4 })[f] || 4;
  const setT = (t, b) => { if (!t) return; const o = size.get(t) || 0; if (!o) P.texN++; P.tex += b - o; size.set(t, b); };
  wrap('activeTexture', u => { unit = u; });
  wrap('bindTexture', (tg, t) => bound.set(unit + '|' + tg, t));
  wrap('texStorage2D', (tg, lv, f, w, h) => { let b = 0; for (let i = 0; i < lv; i++) b += Math.max(1, w >> i) * Math.max(1, h >> i) * bpp(f); setT(bound.get(unit + '|' + tg), b); });
  wrap('texImage2D', (tg, lv, f, ...r) => { if (lv) return; const w = r.length > 4 ? r[0] : r[2] && r[2].width, h = r.length > 4 ? r[1] : r[2] && r[2].height; if (w) setT(bound.get(unit + '|' + tg), w * h * bpp(f)); });
  wrap('deleteTexture', t => { const o = size.get(t); if (o) { P.tex -= o; P.texN--; size.delete(t); } });
  wrap('bindBuffer', (tg, b) => bbound.set(tg, b));
  wrap('bufferData', (tg, d) => { const b = bbound.get(tg), n = typeof d === 'number' ? d : d ? d.byteLength : 0; P.buf += n - (bsize.get(b) || 0); bsize.set(b, n); });
  wrap('deleteBuffer', b => { P.buf -= bsize.get(b) || 0; bsize.delete(b); });
  wrap('bindRenderbuffer', (t, b) => { rbNow = b; });
  wrap('renderbufferStorageMultisample', (t, s, f, w, h) => { const n = s * w * h * bpp(f); P.rb += n - (rbs.get(rbNow) || 0); rbs.set(rbNow, n); });
  let last = 0; const raf = now => { if (last) { const d = now - last; P.worst = Math.max(P.worst, d); if (d > 50) P.long++; } last = now; P.frames++; requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  const M = b => Math.round(b / 1048576);
  setInterval(() => { const [n, mb] = P.canvases(); post({ t: +((performance.now() - T0) / 1000).toFixed(1), phase: P.phase, texMB: M(P.tex), texN: P.texN, bufMB: M(P.buf), msaaMB: M(P.rb), cvLive: n, cvMB: Math.round(mb), cvMade: P.cvMade, frames: P.frames, worst: Math.round(P.worst), set: window.__p && __p.stats ? __p.stats().set : '' }); P.frames = 0; P.worst = 0; }, 1000);
  // what the player does: a tap on the card when it is there, then walking about with the arrow keys
  const key = (type, k) => dispatchEvent(new KeyboardEvent(type, { key: k, code: k, bubbles: true }));
  const iv = setInterval(() => { const b = document.querySelector('.op-picks .savecard.cur, .op-play'); if (b) { clearInterval(iv); post({ note: 'cards at ' + Math.round(performance.now()) }); P.phase = 'cards'; setTimeout(() => { P.phase = 'home'; b.click(); dispatchEvent(new PointerEvent('pointerdown')); const R = (() => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; })(), names = ['dorp', 'huis', 'winkel', 'kat', 'bos', 'hol', 'boomhut', 'blokhut', 'dorp', 'bos', 'wei', 'grot', 'strand', 'regenboog', 'kasteel', 'sneeuw', 'kersthuis']; let n = 0, at = null, k = 0, since = 0;
const tap = (x, y) => { const el = document.elementFromPoint(x, y); if (!el || el.closest('#saves, a, .savecard')) return; for (const ty of ['pointerdown', 'pointerup']) el.dispatchEvent(new PointerEvent(ty, { clientX: x, clientY: y, pointerId: 1, isPrimary: true, bubbles: true, cancelable: true, pointerType: 'touch', button: 0, buttons: ty === 'pointerdown' ? 1 : 0 })); if (el.id !== 'c') el.click && el.click(); };
setTimeout(() => setInterval(() => { try { if (k++ % 9 === 0) { const i = __p.info(); if (!i.playing || ++since > 4) { since = 0; const nm = names[n++ % names.length], p = Object.entries(__p.places(nm)), q = p[Math.floor(R() * p.length)]; P.phase = nm + ':' + q[0]; if (!i.playing) __p.placeAt(q[1][0], q[1][1]); } } else tap(60 + R() * 560, 70 + R() * 200); } catch (e) { post({ err: String(e).slice(0, 160) }); } }, 1100), 1500); }, 3000); } }, 100);
})();
