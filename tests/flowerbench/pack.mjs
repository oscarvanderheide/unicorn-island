// The sketch as one page that needs nothing else:   node tests/flowerbench/pack.mjs <three.module.min.js> <out.html>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
const [three, out] = process.argv.slice(2),
  here = new URL('.', import.meta.url).pathname,
  esbuild = createRequire(homedir() + '/.cache/unicorn-island-build/package.json')('esbuild'),
  r = await esbuild.build({
    entryPoints: [here + 'try.js'],
    bundle: true,
    minify: true,
    write: false,
    format: 'esm',
    legalComments: 'none',
    plugins: [{ name: 'three', setup: b => b.onResolve({ filter: /^https:.*three/ }, () => ({ path: three })) }]
  }),
  js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
writeFileSync(out, readFileSync(here + 'try.html', 'utf8').replace('<!doctype html>\n', '').replace(/<!--.*?-->\n/s, '').replace('<script type="module" src="./try.js"></script>', () => `<script type="module">${js}</script>`));
