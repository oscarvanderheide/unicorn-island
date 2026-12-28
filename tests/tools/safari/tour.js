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
  const iv = setInterval(() => { const b = document.querySelector('.op-picks .savecard.cur, .op-play'); if (b) { clearInterval(iv); post({ note: 'cards at ' + Math.round(performance.now()) }); P.phase = 'cards'; setTimeout(() => { P.phase = 'home'; b.click(); dispatchEvent(new PointerEvent('pointerdown')); const T = window.__TOUR || ['dorp', 'wei', 'bos', 'strand', 'regenboog', 'kasteel', 'sneeuw', 'verkeer', 'dorp']; let i = 0; setTimeout(() => setInterval(() => { const n = T[Math.floor(i / 2)]; if (!n) { P.phase = 'back home'; return; } const p = Object.values(__p.places(n)), q = p[Math.floor((i % 2 ? 0.6 : 0.2) * p.length)]; i++; P.phase = n; __p.placeAt(q[0], q[1]); }, 1800), 1500); }, 3000); } }, 100);
})();
