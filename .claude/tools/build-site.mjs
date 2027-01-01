// Builds the copy of the game that goes online (Cloudflare): node .claude/tools/build-site.mjs <outdir>
// Everything in game/ except notes (*.md), with every comment stripped from the JS, the HTML and the inline scripts
// and styles: the comments quote Oscar by name, and the site must not carry his or the family's names
// (Oscar, 2026-12-17). The code itself stays as written (no renaming, no bundling), so the site runs the same modules.
// Ends with a scan: if a name is still anywhere in the copy, it stops and nothing is deployed.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, extname } from 'node:path';
import { homedir } from 'node:os';
import { createRequire } from 'node:module';

const out = process.argv[2];
if (!out) {
  console.error('usage: node .claude/tools/build-site.mjs <outdir>');
  process.exit(1);
}
const root = join(dirname(new URL(import.meta.url).pathname), '..', '..');
const src = join(root, 'game');

// esbuild, kept in a cache folder of its own outside the repository
const cache = join(homedir(), '.cache', 'unicorn-island-build');
if (!existsSync(join(cache, 'node_modules', 'esbuild'))) {
  mkdirSync(cache, { recursive: true });
  execFileSync('npm', ['install', '--silent', '--prefix', cache, 'esbuild@0.25'], { stdio: 'inherit' });
}
const esbuild = createRequire(join(cache, 'package.json'))('esbuild');
const js = (code, loader = 'js') =>
  esbuild.transformSync(code, { loader, target: 'esnext', charset: 'utf8', legalComments: 'none', minifyWhitespace: true }).code;

rmSync(out, { recursive: true, force: true });
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    if (n.startsWith('.')) return [];
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

let count = 0;
for (const file of walk(src)) {
  const rel = file.slice(src.length + 1);
  const ext = extname(file);
  const dest = join(out, rel);
  mkdirSync(dirname(dest), { recursive: true });
  if (rel === 'music/CREDITS.md') {
    // the music's credits go along (as text), minus who picked the tracks
    const text = readFileSync(file, 'utf8').replace(/,? ?picked by Oscar[^.]*/g, '');
    writeFileSync(join(out, 'music', 'CREDITS.txt'), text);
  } else if (ext === '.md') {
    continue;
  } else if (ext === '.js' || ext === '.mjs') {
    writeFileSync(dest, js(readFileSync(file, 'utf8')));
  } else if (ext === '.html') {
    let h = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    h = h.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, a, body, b) =>
      body.trim() && !/src=/.test(a) ? a + '\n' + js(body) + b : m,
    );
    h = h.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, body, b) => a + '\n' + js(body, 'css') + b);
    writeFileSync(dest, h);
  } else {
    copyFileSync(file, dest);
  }
  count++;
}

// the scan: no name may be left anywhere in what goes online
const hits = walk(out).filter((f) => !/\.(png|jpg|webp|m4a|mp3|ogg|wav)$/.test(f) && /oscar|vanderheide/i.test(readFileSync(f, 'utf8')));
if (hits.length) {
  console.error('NOT built: a name is still in ' + hits.map((f) => f.slice(out.length + 1)).join(', '));
  process.exit(1);
}
console.log(`built ${count} files into ${out}, no names left`);
