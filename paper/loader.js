// While the game loads: the two sisters walk with their baby unicorn over a little paper hill, on a sheet of cream
// paper (Oscar, 2026-12-01: "we need a loading animation because loading can take a few seconds ... i dont really
// like the curtains. they feel ... dull and not matching the game style"; the scene is my pick).
// index.html shows the bare sheet (#loader) from the first paint and hides it once paper.js has built the world
// (hideLoader). This module only cuts the figures out and sets them walking: it imports nothing but the figures,
// so it runs long before the world's hundred files are in.
// Everything moves by CSS animations of transform, drawn once here: they keep running while paper.js holds the page
// busy building the world, where a frame loop would stand still. The walk is the figures' own twelve frames, held
// like stop motion (steps).
import { FIGS, cutout, paperCanvas, WALK } from './figures.js';
import { E, S, P, U, piece } from './cut.js';

const box = document.getElementById('loader');
if (box && !box.classList.contains('gone')) build();

function build() {
  const H = innerHeight,
    W = innerWidth;
  const grain = paperCanvas(256, 11, 500, 0.8);
  // (the grain multiplied into a pale sky blue)
  box.style.backgroundImage = `url(${grain.toDataURL()})`;
  box.style.backgroundBlendMode = 'multiply';

  // the sun, up in the corner: a mustard disc with rays, turning very slowly
  const sun = cutout(
    120,
    120,
    g => {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2,
          c = Math.cos(a),
          s = Math.sin(a);
        piece(
          g,
          '#E6B748',
          P([
            [60 + c * 38 - s * 7, 60 + s * 38 + c * 7],
            [60 + c * 54, 60 + s * 54],
            [60 + c * 38 + s * 7, 60 + s * 38 - c * 7]
          ]),
          0.6
        );
      }
      piece(g, '#F2C65C', E(60, 60, 34, 34), 1.2);
    },
    grain,
    1.5
  );
  const sunBox = document.createElement('div');
  sunBox.className = 'ld-sun';
  const ss = Math.max(64, Math.min(H * 0.3, 150));
  sunBox.style.width = sunBox.style.height = ss + 'px';
  sunBox.style.left = W * 0.06 + 'px';
  sunBox.style.top = H * 0.06 + 'px';
  sun.style.width = sun.style.height = '100%';
  sunBox.appendChild(sun);
  box.appendChild(sunBox);

  // the clouds: three paper clouds of round puffs, drifting slowly to the left at their own speeds
  const cloud = (w, h) =>
    cutout(
      w,
      h,
      g => {
        piece(
          g,
          '#FCF8F1',
          U(
            E(w * 0.3, h * 0.62, w * 0.2, h * 0.26),
            E(w * 0.5, h * 0.42, w * 0.22, h * 0.32),
            E(w * 0.7, h * 0.6, w * 0.19, h * 0.25),
            E(w * 0.5, h * 0.7, w * 0.36, h * 0.16)
          )
        );
      },
      grain,
      1.5
    );
  [
    [0.3, 0.1, 150, 70, 38],
    [0.62, 0.04, 110, 54, 52],
    [0.9, 0.26, 170, 76, 30]
  ].forEach(([x, y, w, h, sec], i) => {
    const c = cloud(w, h),
      d = document.createElement('div');
    d.className = 'ld-cloud';
    const s = Math.max(0.55, Math.min(1.2, H / 420));
    c.style.width = w * s + 'px';
    d.style.top = y * H + 'px';
    d.style.animationDuration = sec + 's';
    // (each starts somewhere along its way, so the sky is not empty at first)
    d.style.animationDelay = -sec * x + 's';
    d.appendChild(c);
    box.appendChild(d);
  });

  // the hill: a strip of green paper with a gently waving top and a few tufts and flowers, two tiles long, sliding
  // left by one tile and over again, so the walkers seem to go on and on
  const hillY = H * 0.68,
    tile = Math.max(W, 700),
    pad = 30,
    hh = H - hillY + 30 + pad,
    hc = document.createElement('canvas'),
    dpr = Math.min(devicePixelRatio || 1, 2);
  hc.width = tile * 2 * dpr;
  hc.height = hh * dpr;
  const g = hc.getContext('2d');
  g.scale(dpr, dpr);
  g.colour = true;
  const wave = x => pad + 14 + Math.sin((x / tile) * Math.PI * 4) * 7 + Math.sin((x / tile) * Math.PI * 6 + 1) * 3;
  const band = (col, dy, lift) =>
    piece(
      g,
      col,
      q => {
        q.moveTo(0, hh + 5);
        for (let x = 0; x <= tile * 2; x += 8) q.lineTo(x, wave(x) + dy);
        q.lineTo(tile * 2, hh + 5);
      },
      lift
    );
  band('#a9cf8a', 0, 1.5);
  band('#97c27a', 34, 1);
  // tufts and little flowers along the top: the same ones in both tiles
  const pick = [0.07, 0.2, 0.33, 0.47, 0.61, 0.74, 0.9];
  for (let k = 0; k < 2; k++)
    pick.forEach((p, i) => {
      const x = (p + k) * tile,
        y = wave(x) + 4;
      if (i % 2) {
        piece(
          g,
          '#7fb066',
          S([
            [x - 9, y + 4],
            [x - 6, y - 8],
            [x - 2, y - 1],
            [x + 1, y - 12],
            [x + 4, y - 1],
            [x + 8, y - 7],
            [x + 10, y + 4]
          ]),
          0.6
        );
      } else {
        const col = ['#F4A6C4', '#E6B748', '#BBA6EA', '#FCF8F1'][i % 4];
        piece(
          g,
          '#7fb066',
          S([
            [x - 1, y + 4],
            [x - 1, y - 9],
            [x + 1, y - 9],
            [x + 1, y + 4]
          ]),
          0.3
        );
        piece(g, col, E(x, y - 12, 5, 5), 0.6);
        piece(g, '#E6B748', E(x, y - 12, 1.8, 1.8), 0.3);
      }
    });
  // the grain only on the paper: cut a sheet of it to the hill's shape, then multiply that in
  const gc = document.createElement('canvas');
  gc.width = hc.width;
  gc.height = hc.height;
  const gg = gc.getContext('2d');
  gg.fillStyle = gg.createPattern(grain, 'repeat');
  gg.fillRect(0, 0, gc.width, gc.height);
  gg.globalCompositeOperation = 'destination-in';
  gg.drawImage(hc, 0, 0);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(gc, 0, 0);
  const hill = document.createElement('div');
  hill.className = 'ld-hill';
  hill.style.top = hillY - pad + 'px';
  hill.style.width = tile * 2 + 'px';
  hill.style.height = hh + 'px';
  hill.style.setProperty('--tile', -tile + 'px');
  hc.style.width = '100%';
  hc.style.height = '100%';
  hill.appendChild(hc);
  box.appendChild(hill);

  // the walkers, right to left: the baby in front, Anna, Fenna; each a strip of its twelve walk frames behind a window
  // one frame wide (feet on the hill, heights as in the world: Anna 1.2, Fenna 1.38, the baby .95)
  const unit = Math.max(48, Math.min(H * 0.3, 170)),
    walkers = [
      ['baby', 0.6],
      ['anna', 0.47],
      ['fenna', 0.36]
    ];
  walkers.forEach(([name, at], n) => {
    const f = FIGS[name],
      S2 = 1.25,
      fw = f.w * S2,
      fh = f.h * S2;
    const strip = document.createElement('canvas');
    strip.width = fw * WALK;
    strip.height = fh;
    const sg = strip.getContext('2d');
    for (let i = 1; i <= WALK; i++)
      sg.drawImage(
        cutout(f.w, f.h, c => f.draw(c, i), grain, S2),
        (i - 1) * fw,
        0
      );
    const tall = unit * f.size,
      wide = (tall * f.w) / f.h;
    const win = document.createElement('div');
    win.className = 'ld-walker';
    win.style.width = wide + 'px';
    win.style.height = tall + 'px';
    win.style.left = at * W - wide / 2 + 'px';
    // (the feet stand about a tenth of the drawing above its bottom edge; they stand a little into the hill)
    win.style.top = hillY + 16 - tall * 0.95 + 'px';
    strip.style.width = wide * WALK + 'px';
    strip.style.height = tall + 'px';
    // (not all in step)
    strip.style.animationDelay = -n * 0.29 + 's';
    win.appendChild(strip);
    box.appendChild(win);
  });
  box.classList.add('drawn');
}
