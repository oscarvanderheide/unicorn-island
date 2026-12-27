// Draws zones.mjs over the game's own maps. First SETS=dorp,bos node cdp.mjs tests/t-paper-map.mjs, then from the worktree root:
//   node docs/islands/grass-maps/draw.mjs        keeps tmp-shots/grass-<set>.html; a browser makes the picture of it (1800 wide)
import fs from 'node:fs';
import path from 'node:path';
const { MAPS } = await import(`./${process.env.ZONES || 'zones'}.mjs`);

const W = 1800,
  COL = { go: ['#0f7a3d', '#d8ffd0'], ask: ['#d9730d', '#fff0c9'], no: ['#b3246b', '#ffd9ea'] },
  STONES = ['#bdb5a6', '#c9c2b4', '#d3cdc0'];
for (const [set, Q] of Object.entries(MAPS)) {
  const M = JSON.parse(fs.readFileSync(`tmp-shots/map-${set}.json`)),
    V = M.view,
    [x0, z0, x1, z1] = Q.crop,
    k = W / (x1 - x0),
    H = Math.round((z1 - z0) * k),
    X = x => ((x - x0) * k).toFixed(1),
    Z = z => ((z - z0) * k).toFixed(1),
    pts = p => p.map(([x, z]) => X(x) + ',' + Z(z)).join(' '),
    // a soft line through the corners
    round = p => {
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        n = p.length,
        s = mid(p[n - 1], p[0]);
      return `M${X(s[0])} ${Z(s[1])}` + p.map((q, i) => { const m = mid(q, p[(i + 1) % n]); return `Q${X(q[0])} ${Z(q[1])} ${X(m[0])} ${Z(m[1])}`; }).join('') + 'Z';
    },
    size = s => { const a = s.pts.map(p => p[0]), b = s.pts.map(p => p[1]); return Math.max(Math.max(...a) - Math.min(...a), Math.max(...b) - Math.min(...b)); },
    bos = set === 'bos',
    // where she walks in the forest: its rooms and ways; all the rest is wood
    rooms = bos ? M.floors.slice(5, 33).filter(f => f.pts && !f.swim) : [],
    land = bos ? rooms : M.slabs.filter((s, i) => i === 7 || i === 8),
    keep = bos
      ? ''
      : M.slabs.filter(s => size(s) < 1 && s.top <= 0.02 && STONES.includes(s.col)).map(s => `<circle cx="${X(s.pts[0][0])}" cy="${Z(s.pts[0][1])}" r="${0.55 * k}"/>`).join('') +
        M.slabs.filter(s => ['#a6d3dc', '#9db3b8', '#d3c4a6'].includes(s.col) || (s.col === '#bccb84' && s.top < 0.1)).map(s => `<polygon points="${pts(s.pts)}" stroke="#000" stroke-width="${0.5 * k}"/>`).join('');
  const area = ([kind, id, , p, , more], i) => [p, ...(more ? [more] : [])].map(q => `<path d="${round(q)}" fill="${Q.open && kind !== "no" ? COL[kind][0] + "55" : `url(#${kind})`}" stroke="${COL[kind][0]}" stroke-width="7"/><path d="${round(q)}" fill="none" stroke="#fff" stroke-width="2"/>`).join(''),
    mid = p => { const a = p.map(q => q[0]), b = p.map(q => q[1]); return [(Math.min(...a) + Math.max(...a)) / 2, (Math.min(...b) + Math.max(...b)) / 2]; },
    badge = (kind, id, x, y, r = 25) =>
      (kind === 'no' ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="7"` : `<circle cx="${x}" cy="${y}" r="${r}"`) +
      ` fill="${COL[kind][0]}" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y + 1}" class="b">${id}</text>`,
    grass = (id, a, b) => `<pattern id="${id}" width="34" height="30" patternUnits="userSpaceOnUse"><rect width="34" height="30" fill="${a}" fill-opacity=".62"/><path d="M9 14L4 5M9 14V2M9 14L14 5M26 28L21 19M26 28V16M26 28L31 19" fill="none" stroke="${b}" stroke-width="2.6" stroke-linecap="round"/></pattern>`,
    img = 'data:image/png;base64,' + fs.readFileSync(`tmp-shots/map-${set}.png`).toString('base64');
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${grass('go', COL.go[0], COL.go[1])}${grass('ask', COL.ask[0], COL.ask[1])}
<pattern id="no" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="${COL.no[0]}" fill-opacity=".14"/><rect width="5" height="16" fill="${COL.no[0]}" fill-opacity=".55"/></pattern>
<pattern id="wood" width="44" height="46" patternUnits="userSpaceOnUse"><rect width="44" height="46" fill="#2f5a37" fill-opacity=".8"/><path d="M11 3l8 17H3zM33 26l8 17H25z" fill="#5d8a55"/></pattern>
<clipPath id="land">${land.map(f => `<polygon points="${pts(f.pts)}"/>`).join('')}</clipPath>
<mask id="keep"><rect width="${W}" height="${H}" fill="#fff"/>${keep}</mask>
<mask id="trees"><rect width="${W}" height="${H}" fill="#000"/>${M.slabs.filter((s, i) => i === 4 || i === 5).map(s => `<polygon fill="#fff" points="${pts(s.pts)}"/>`).join('')}${land.map(f => `<polygon points="${pts(f.pts)}"/>`).join('')}${M.slabs.filter((s, i) => i === 7).map(s => `<polygon points="${pts(s.pts)}"/>`).join('')}<rect x="${X(21.6)}" y="${Z(-46)}" width="${4 * k}" height="${3.4 * k}"/><rect x="${X(-28)}" y="${Z(-43.6)}" width="${3.8 * k}" height="${2.8 * k}"/></mask></defs>
<image href="${img}" x="${X(V.x)}" y="${Z(V.z)}" width="${V.w * k}" height="${V.h * k}" preserveAspectRatio="none"/>
${bos ? `<rect width="${W}" height="${H}" fill="url(#wood)" mask="url(#trees)"/>` : ''}
<g${Q.open ? "" : ' clip-path="url(#land)"'}><g${Q.open ? "" : ' mask="url(#keep)"'}>${Q.zones.filter(z => z[0] !== 'no').map(area).join('')}</g></g>
${Q.zones.filter(z => z[0] === 'no').map(area).join('')}
${Q.names.map(([s, x, z]) => `<text class="n" x="${X(x)}" y="${Z(z)}">${s}</text>`).join('')}
${Q.zones.map(([kind, id, , p, , more]) => [p, ...(more ? [more] : [])].map((q, i) => { const [a, b] = Q.tags[id]?.[i] ?? mid(q); return badge(kind, id, +X(a), +Z(b)); }).join('')).join('')}
</svg>`;
  const col = (kind, head) => `<section><h2 style="color:${COL[kind][0]}">${head}</h2>${Q.zones.filter(z => z[0] === kind).map(([, id, name, , why]) => `<div class="r"><svg width="50" height="50">${badge(kind, id, 25, 25, 21)}</svg><p><b>${name}</b><br>${why}</p></div>`).join('')}</section>`;
  fs.writeFileSync(
    `tmp-shots/${Q.file || 'grass-' + set}.html`,
    `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;width:${W}px;background:#fbf6ea;font:25px/1.25 ui-rounded,system-ui,sans-serif;color:#2c2a26}
h1{font-size:46px;margin:22px 32px 14px}h1 small{font-size:27px;font-weight:500;margin-left:18px}svg{display:block}.b{fill:#fff;font:800 28px ui-rounded,system-ui;text-anchor:middle;dominant-baseline:central}
.n{font:700 24px ui-rounded,system-ui;text-anchor:middle;fill:#2c2a26;stroke:#fff;stroke-width:6px;paint-order:stroke;stroke-linejoin:round}
main{display:grid;grid-template-columns:1fr 1fr 1fr;gap:34px;padding:22px 32px 30px}h2{font-size:32px;margin:0 0 12px}.r{display:flex;gap:14px;margin-bottom:12px}.r svg{flex:none}p{margin:0}</style>
<h1>${Q.title}<small>${Q.start}</small></h1>${svg}<main>${col('go', Q.heads?.go || 'Grass fits here')}${col('ask', Q.heads?.ask || 'Your call')}${col('no', Q.heads?.no || 'Better kept short')}</main>`
  );
  console.log(path.resolve(`tmp-shots/${Q.file || 'grass-' + set}.html`), H);
}
