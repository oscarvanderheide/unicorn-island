// A strip of pictures through a motion, taken inside the page by the game's own clock (a screenshot from outside takes so long
// on a busy Mac that whole poses are missed). film(t, { every, n, crop: [x, y, w, h] in points, cols, scale, info }) starts it;
// await reel.save(file) waits until all n are taken and writes one contact sheet, each with its time (and what `info` says).
import fs from 'node:fs';
export async function film(t, { every = 0.3, n = 16, crop = [200, 0, 420, 313], cols = 4, scale = 1, info = "''" } = {}) {
  await t.ev(`{
    const cv = document.querySelector('canvas'), r = cv.getBoundingClientRect(), k = cv.width / r.width, [x, y, w, h] = ${JSON.stringify(crop)};
    const sh = document.createElement('canvas'); sh.width = w * ${scale} * ${cols}; sh.height = h * ${scale} * ${Math.ceil(n / cols)};
    const g = sh.getContext('2d'); let i = 0, t0 = __p.clock();
    window.__reel = { done: false, url: () => sh.toDataURL('image/jpeg', 0.9) };
    const step = () => {
      if (i < ${n} && __p.clock() - t0 >= i * ${every} - 1e-3) {
        const X = (i % ${cols}) * w * ${scale}, Y = Math.floor(i / ${cols}) * h * ${scale};
        g.drawImage(cv, x * k, y * k, w * k, h * k, X, Y, w * ${scale}, h * ${scale});
        g.fillStyle = '#fff'; g.fillRect(X, Y, 118, 15); g.fillStyle = '#000'; g.font = '11px sans-serif';
        g.fillText((__p.clock() - t0).toFixed(1) + ' ' + (${info}), X + 3, Y + 11); i++;
      }
      if (i < ${n}) requestAnimationFrame(step); else window.__reel.done = true;
    };
    requestAnimationFrame(step);
  }`);
  return { async save(file) {
    for (let i = 0; i < 400 && !(await t.ev('window.__reel.done')); i++) await t.sleep(300);
    fs.mkdirSync('tmp-shots', { recursive: true });
    fs.writeFileSync(file, Buffer.from((await t.ev('window.__reel.url()')).split(',')[1], 'base64')); console.log('film', file);
  } };
}
