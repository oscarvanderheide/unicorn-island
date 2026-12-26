// The sounds of a recorded film (film-clip.mjs), each with the picture as it was at that moment: node tests/tools/film-sounds.mjs meet hug
//   -> tmp-shots/sounds-meet.png. Sounds within a fifth of a second share a picture. Needs ffmpeg and ImageMagick (the Mac)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
for (const n of process.argv.slice(2)) {
  const dir = `tests/tmp/sounds-${n}`,
    at = [];
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [s, name, ...a] of JSON.parse(readFileSync(`tests/tmp/film-${n}.json`, 'utf8'))) {
    const what = [name, ...a].join(' ').slice(0, 26),
      last = at.at(-1);
    if (last && s - last.s < 0.2) last.what.includes(what) || last.what.push(what);
    else at.push({ s, what: [what] });
  }
  // (a clip that can be searched: what the recorder writes cannot)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `tests/tmp/film-${n}.webm`, '-vf', 'scale=360:-2,fps=25', '-g', '10', `${dir}/clip.mp4`]);
  const args = [];
  at.forEach(({ s, what }, i) => {
    const f = `${dir}/${String(i).padStart(3, '0')}.png`;
    try {
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(s + 0.12), '-i', `${dir}/clip.mp4`, '-frames:v', '1', f]);
      // (after the end of the clip there is no picture any more)
      if (existsSync(f)) args.push('-label', `${s.toFixed(1)}  ${what.slice(0, 3).join(', ')}`, f);
    } catch {}
    console.log(n, s.toFixed(1), what.join(', '));
  });
  execFileSync('montage', ['-font', '/System/Library/Fonts/Helvetica.ttc', '-pointsize', '15', ...args, '-tile', '4x', '-geometry', '+4+4', `tmp-shots/sounds-${n}.png`]);
}
