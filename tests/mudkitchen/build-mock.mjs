// The mockup as one page: node tests/mudkitchen/build-mock.mjs <out.html>
import { createRequire } from 'node:module'; import { homedir } from 'node:os'; import { join, dirname } from 'node:path'; import { writeFileSync } from 'node:fs';
const here = dirname(new URL(import.meta.url).pathname), esbuild = createRequire(join(homedir(), '.cache/unicorn-island-build/package.json'))('esbuild');
const r = await esbuild.build({ entryPoints: [join(here, 'mock.js')], bundle: true, write: false, format: 'esm', target: 'es2022', minify: true, legalComments: 'none', loader: { '.jpg': 'dataurl' } });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
writeFileSync(process.argv[2], `<title>Mud kitchen mockup</title>
<meta name="claude:search" content="A playable mockup of a paper cut-out mud kitchen in a garden. Tap things to collect them in a basket, tip them into a bowl of mud, stir with a finger and bake a mud cake. A toy without words, like a small picture-book game.">
<meta name="claude:viewport-fit-sides" content="cover">
<style>html,body{height:100%;margin:0;overflow:hidden;background:#a9bb52;touch-action:none}:root{padding:0!important}#c{position:fixed;left:50%;top:50%;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}</style>
<canvas id="c" role="img" aria-label="A play kitchen of old planks by a brook, with a bowl of mud and things to throw in"></canvas>
<script type="module">${js}</script>`);
console.log((js.length / 1024) | 0, 'KB');
