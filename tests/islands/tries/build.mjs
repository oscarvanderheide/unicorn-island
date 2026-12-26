// The two tries as a page of their own, to publish: node tests/islands/tries/build.mjs <outdir>
// Takes only the files they use, without comments (as .claude/tools/build-site.mjs does), and stops if a name is left in one.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve, relative } from 'node:path';
import { homedir } from 'node:os';
import { createRequire } from 'node:module';
const here = dirname(new URL(import.meta.url).pathname),
  root = resolve(here, '../../..'),
  out = resolve(process.argv[2]),
  cache = join(homedir(), '.cache', 'unicorn-island-build');
if (!existsSync(join(cache, 'node_modules', 'esbuild'))) {
  mkdirSync(cache, { recursive: true });
  execFileSync('npm', ['install', '--silent', '--prefix', cache, 'esbuild@0.25'], { stdio: 'inherit' });
}
const es = createRequire(join(cache, 'package.json'))('esbuild');
rmSync(out, { recursive: true, force: true });
const seen = new Set();
const take = f => {
  if (seen.has(f)) return;
  seen.add(f);
  const src = readFileSync(f, 'utf8'),
    code = es.transformSync(src, { loader: 'js', target: 'esnext', charset: 'utf8', legalComments: 'none', minifyWhitespace: true }).code,
    to = join(out, relative(root, f));
  if (/oscar|vanderheide/i.test(code)) throw new Error('a name is left in ' + f);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, code);
  for (const m of code.matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)) take(resolve(dirname(f), m[1]));
};
for (const n of ['cake', 'sweets']) {
  take(join(here, n + '.js'));
  copyFileSync(join(here, n + '.html'), join(out, relative(root, here), n + '.html'));
}
copyFileSync(join(here, 'index.html'), join(out, 'index.html'));
for (const n of ['cake', 'sweets']) copyFileSync(join(here, n + '.jpg'), join(out, n + '.jpg'));
console.log([...seen].map(f => relative(root, f)).join('\n'));
