// The wall where drawings walk as one loose page, to try on a phone: tmp-shots/drawings-that-walk.html (no server, no three.js; the girl and the unicorn are
// pictures in it). ROOD=0 node cdp.mjs tests/tools/cavewall-page.mjs
import { readFileSync, writeFileSync } from 'node:fs';
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/cavewall.html?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__w')); i++) await t.sleep(200);
  const pics = JSON.parse(await t.ev(`(() => {
    const { drawKid, FIGS } = window.__figs;
    const one = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w * 3; c.height = h * 3; const g = c.getContext('2d'); g.scale(3, 3); g.colour = true; draw(g); return c.toDataURL(); };
    return JSON.stringify({ stand: one(200, 240, g => drawKid(g, 'anna', { view: 'back', pose: 'stand' })), up: one(200, 240, g => drawKid(g, 'anna', { view: 'back', pose: 'up' })), baby: one(220, 200, g => FIGS.baby.back(g, 0)) });
  })()`));
  const names = src => [...src.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]),
    mod = f => { const src = readFileSync('game/' + f, 'utf8'); return `(() => {\n${src.replace(/^import .*;$/gm, '').replace(/^export (const|function|\{.*)/gm, (m, k) => (k[0] === '{' ? '' : k))}\nreturn { ${names(src).join(', ')} };\n})()`; };
  const uses = readFileSync('game/cavewall.js', 'utf8');
  const wall = `(() => {\n${uses.replace(/^import .*;$/gm, '').replace(/^export /gm, '')}\nreturn { caveWall };\n})()`;
  const page = `<title>Drawings that walk</title>
<meta name="claude:search" content="A paper cave wall to draw on with a finger. Every line gets legs and a face and walks off: a wiggle becomes a caterpillar, a round scribble hops, a dot jumps like a flea. A drawing toy without words, meant for a phone held sideways.">
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#533a3f;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
canvas#wall{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none}
</style>
<canvas id="wall" aria-label="A cave wall to draw on"></canvas>
<script type="module">
const pics = ${JSON.stringify(pics)}, img = {};
await Promise.all(Object.entries(pics).map(([k, src]) => { img[k] = new Image(); img[k].src = src; return img[k].decode(); }));
const drawKid = (g, who, o) => g.drawImage(img[o.pose], 0, 0, 200, 240), FIGS = { baby: { back: g => g.drawImage(img.baby, 0, 0, 220, 200) } };
const { cutout, paperCanvas, rng, TAU, E, S, C, U, P, piece, ink, eye } = ${mod('cut.js')};
const { makeWall, bend, WALL } = ${mod('walldraw.js')};
const { caveWall } = ${wall};
const w = caveWall(document.getElementById('wall'), { sound: !/[?&]test/.test(location.search) });
if (/[?&]test/.test(location.search)) window.__w = w;
</script>
`;
  writeFileSync('tmp-shots/drawings-that-walk.html', page);
  console.log('page', Math.round(page.length / 1024) + ' KB', 'imports left', (page.match(/^import /gm) || []).length);
}
