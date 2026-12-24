// Cut paper scenery for the two sides of the biscuit doors.
import { standCard } from './cardfield.js';

const milk = '#fff4d6',
  chocolate = '#663949',
  jam = '#da4967',
  honey = '#ffba48',
  mint = '#53b7a3';
const candy = [jam, honey, mint, '#9672bc', '#ff976b'];
function print(w, h, size, draw) {
  return standCard(
    {
      w,
      h,
      draw(g) {
        const fill = c => {
          g.fillStyle = c;
          g.fill();
        };
        const dot = (x, y, r, c, ry = r) => {
          g.beginPath();
          g.ellipse(x, y, r, ry, 0, 0, 7);
          fill(c);
        };
        const box = (x, y, a, b, r, c) => {
          g.beginPath();
          g.roundRect(x, y, a, b, r);
          fill(c);
        };
        const path = (d, c, width) => {
          const p = new Path2D(d);
          if (width) {
            g.strokeStyle = c;
            g.lineWidth = width;
            g.lineCap = 'round';
            g.lineJoin = 'round';
            g.stroke(p);
          } else {
            g.fillStyle = c;
            g.fill(p);
          }
        };
        const gem = (x, y, r, c) => {
          dot(x, y + 2, r, chocolate);
          dot(x, y, r, c);
          dot(x - r * 0.28, y - r * 0.35, r * 0.25, milk, r * 0.16);
        };
        const heart = (x, y, s, c) => {
          g.save();
          g.translate(x, y);
          g.scale(s, s);
          path('M0 17 Q-26 -1 -14 -11 Q-7 -16 0 -7 Q7 -16 14 -11 Q26 -1 0 17', c);
          g.restore();
        };
        draw({ g, dot, box, path, heart, gem });
      }
    },
    size,
    1.3
  );
}

const drawCub = ({ dot, path, heart }, col, sad, asleep) => {
  const shade = '#b24d54';
  for (const x of [36, 124]) {
    dot(x, 35, 25, col);
    dot(x, 35, 15, shade);
    dot(x, 33, 12, '#ffb49a');
  }
  dot(80, 113, 46, col, 47);
  dot(80, 122, 30, '#ffe0ae', 33);
  for (const x of [44, 116]) {
    dot(x, 146, 23, col, 19);
    dot(x, 147, 14, shade, 12);
    dot(x, 148, 12, '#ffbc99', 10);
  }
  dot(80, 70, 62, col, 51);
  dot(80, 87, 28, '#fff0cc', 21);
  for (const x of [48, 112]) {
    dot(x - 4, 83, 11, '#ff938a', 6);
    if (asleep) path('M' + (x - 8) + ' 67 Q' + x + ' 74 ' + (x + 8) + ' 67', chocolate, 3);
    else {
      dot(x, 67, 6, chocolate, 8);
      dot(x - 2, 64, 2, 'white');
    }
    if (sad) {
      const d = x === 48 ? 1 : -1;
      path('M' + (x - d * 7) + ' 54 l' + d * 14 + ' -6', chocolate, 4);
      dot(x, 79, 4, '#a4efff', 8);
    }
    dot(x < 80 ? 30 : 130, 116, 17, col, 20);
  }
  dot(80, 80, 9, chocolate, 6);
  dot(78, 78, 3, 'white', 1.5);
  path(sad ? 'M71 97 Q80 87 89 97' : asleep ? 'M74 95 Q80 99 86 95' : 'M66 90 Q80 106 94 90', chocolate, 3);
  path('M40 43 Q48 34 62 32', '#ffffff99', 6);
  path('M55 114 L80 122 105 114 105 136 80 128 55 136Z', mint);
  heart(80, 124, 0.52, jam);
};
export function cub(col, sad = false, size = 1.48, asleep = false) {
  return print(160, 172, size, q => drawCub(q, col, sad, asleep));
}
const PARTY = ['#4fa3d8', '#f2ca62', '#e0457b', '#53b7a3'];
/** little flags along a line of points, each hanging from the string */
const flags = ({ path }, pts, from = 0) => {
  path('M' + pts.map(p => p.join(' ')).join(' L'), chocolate, 3);
  pts.slice(1).forEach(([x, y], i) => {
    const [a, b] = pts[i],
      mx = (a + x) / 2,
      my = (b + y) / 2,
      ux = (x - a) * 0.46,
      uy = (y - b) * 0.46;
    path(`M${mx - ux} ${my - uy} L${mx + ux} ${my + uy} L${mx - uy * 0.4} ${my + 36} Z`, PARTY[(i + from) % 4]);
  });
};
/** paper hats, one in the other; (x, y) the middle of the lowest one's rim */
const hats = ({ dot, path }, x, y, n) => {
  for (let i = 0; i < n; i++) {
    const b = y - i * 21,
      w = 43 - i * 2;
    path(`M${x - w} ${b} Q${x} ${b + 15} ${x + w} ${b} L${x + 5} ${b - 72} L${x - 5} ${b - 72} Z`, PARTY[i % 4]);
    path(`M${x - w} ${b} Q${x} ${b + 15} ${x + w} ${b}`, milk, 5);
  }
  dot(x, y - (n - 1) * 21 - 74, 10, milk);
};
/** a cub caught with a thing for the party, all in one drawing: 'flags' tangled in the bunting, 'hats' four of them over its
 *  eyes, 'balloon' asleep on one (its own feet are then `BALLOON` above the card's) */
export const BALLOON = 0.6;
export function partyCub(col, what, size = 0.84) {
  const one = size / 172;
  if (what === 'flags')
    return print(210, 172, size, q => {
      q.g.translate(25, 0);
      drawCub(q, col);
      flags(q, [
        // (high on its forehead: its eyes stay free)
        [14, 20],
        [48, 12],
        [82, 10],
        [116, 16],
        [148, 40]
      ]);
      flags(
        q,
        [
          [148, 40],
          [166, 84],
          [134, 106],
          [98, 116],
          [60, 116],
          [24, 104],
          [-4, 116],
          [-14, 144]
        ],
        1
      );
    });
  if (what === 'hats')
    return print(160, 272, one * 272, q => {
      q.g.translate(0, 100);
      drawCub(q, col);
      hats(q, 80, 70, 4);
    });
  return print(160, 172 + BALLOON / one, size + BALLOON, q => {
    const y = 172 + BALLOON / one;
    q.path(`M80 ${y - 18} L68 ${y - 3} L92 ${y - 3} Z`, '#d8a92e');
    q.dot(80, y - 72, 70, '#ffd45e', 60);
    q.dot(44, y - 84, 9, '#fff3c4', 17);
    drawCub(q, col, false, true);
  });
}
/** what they hide behind their backs: the hats in a stack, the bunting bundled up with both its ends out */
export function hatStack(size = 0.72) {
  return print(110, 164, size, q => hats(q, 55, 146, 4));
}
export function bundle(size = 0.62) {
  return print(400, 104, size, q =>
    flags(q, [
      [8, 52],
      [52, 28],
      [100, 14],
      [150, 10],
      [200, 8],
      [250, 10],
      [300, 14],
      [348, 28],
      [392, 52]
    ])
  );
}
export function biscuit() {
  // Printed once, then mirrored about the seam.
  return print(300, 420, 6.6, ({ dot, box, path, gem, heart }) => {
    box(0, 0, 300, 420, 3, '#78404a');
    box(4, 4, 284, 428, 32, '#be6a42');
    box(8, 10, 269, 418, 34, '#f1a154');
    box(19, 19, 247, 406, 30, '#ffcf80');
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 15; j++) {
        let x = 25 + i * 25 + (j % 2) * 12,
          y = 29 + j * 27;
        dot(x, y, 3, '#dc8948');
        dot(x, y + 2, 2, '#ffedab');
      }
    path('M18 425 V326 Q18 218 144 218 H286 V425', '#ae543d');
    path('M33 425 V326 Q33 234 144 234 H286 V425', '#d17a42');
    path('M50 425 V326 Q50 251 144 251 H273 V425', '#e89549');
    path('M20 420 V326 Q20 221 144 221 H277 V420', milk, 10);
    path('M60 420 V326 Q60 262 144 262 H249 V420', '#ffcf81', 5);
    for (let i = 0; i < 6; i++) gem(89 + i * 30, 238, 7, candy[i % 5]);
    for (let i = 0; i < 4; i++) gem(35, 316 + i * 30, 7, candy[(i + 2) % 5]);
    for (let i = 0; i < 5; i++) {
      path('M' + (69 + i * 37) + ' 420 v-123', '#cb743c', 3);
      dot(88 + i * 37, 311, 4, '#b56036');
    }
    gem(247, 352, 18, chocolate);
    heart(247, 351, 0.84, '#ffdd72');
  });
}

export function hedge(size, pink) {
  const a = pink ? ['#a14b68', '#e87795', '#ffabc1', '#ffd2cd'] : ['#356565', '#47977b', '#81c291', '#bfdf95'];
  // (round clumps standing on the ground, all of each inside the card: they ran past its foot and were cut off flat there,
  // as if sunk into the earth, Oscar 2026-12-18 "the bushes ... are like inside the earth at the bottom". Under them a row of
  // small dark bumps, the shade where the bush meets the ground, its lowest points touching it)
  const bush = print(280, 160, size, ({ dot, path }) => {
    for (let i = 0; i < 10; i++) dot(24 + i * 26, 146, 15, a[0], 11);
    for (let i = 0; i < 8; i++) {
      const x = 40 + i * 29,
        y = 94 + 12 * Math.sin(i * 1.8);
      dot(x, y + 8, 36, a[0]);
      dot(x, y, 33, a[1]);
      dot(x - 5, y - 19, 21, a[2]);
      dot(x - 11, y - 28, 8, a[3]);
    }
    for (let i = 0; i < 18; i++) {
      let x = 30 + i * 12.5,
        y = 92 + 22 * Math.sin(i * 2.7);
      path('M' + x + ' ' + y + ' l6 -6', a[2], 4);
      if (i % 3 === 0) {
        dot(x, y, 7, milk);
        dot(x, y, 3, honey);
      }
    }
  });
  bush.userData.flecks = a.slice(1, 3);
  return bush;
}
export function tree(size, tint) {
  return print(240, 360, size, ({ dot, path, box }) => {
    box(105, 96, 30, 270, 14, chocolate);
    box(108, 96, 19, 270, 9, '#ffefd4');
    // (its foot flares out into roots, so it stands in the ground rather than being cut off at it)
    path('M88 360 C103 352 107 332 106 296 L134 296 C133 332 137 352 152 360 Z', chocolate);
    path('M98 358 C108 350 111 332 109 300 L127 300 C126 332 129 350 140 358 Z', '#ffefd4');
    for (let i = 0; i < 8; i++) path('M109 ' + (215 + i * 19) + ' l17 -11', jam, 9);
    for (let i = 0; i < 9; i++) {
      const x = 119 + 68 * Math.cos(i * 0.79),
        y = 125 + 71 * Math.sin(i * 0.79);
      dot(x, y, 45, '#9b526b', 50);
      dot(x, y - 12, 44, tint, 47);
    }
    dot(119, 119, 79, tint);
    path('M35 105 Q30 71 65 70 Q71 33 104 42 Q113 23 140 32', '#fff4dcaa', 12);
    for (let i = 0; i < 23; i++) {
      const x = 120 + Math.sin(7 * i) * Math.sqrt(i) * 18,
        y = 118 + Math.cos(7 * i) * Math.sqrt(i) * 17;
      path('M' + x + ' ' + y + ' l' + (i % 2 ? 7 : -7) + ' 7', i % 3 ? milk : candy[i % 5], 5);
    }
  });
}

export function cottage(size, roof, wall) {
  return print(340, 345, size, ({ box, dot, path, gem, heart }) => {
    box(236, 44, 41, 98, 6, chocolate);
    box(229, 40, 55, 18, 8, milk);
    box(32, 145, 276, 204, 14, '#984c42');
    box(40, 146, 257, 192, 12, wall);
    for (let i = 0; i < 7; i++) box(41, 174 + i * 24, 256, 3, 1, '#ae57464d');
    path('M16 156 L169 18 324 156Z', wall);
    path('M18 169 L169 30 322 169', chocolate, 31);
    path('M18 154 L169 18 322 154', roof, 31);
    path('M18 144 L169 14 322 144', milk, 17);
    for (let i = 0; i < 9; i++) dot(25 + i * 36, 146 - Math.min(i, 8 - i) * 31, 10, milk, 15 + (i % 3) * 5);
    for (let i = 0; i < 12; i++) gem(37 + i * 24, 171, 8, candy[i % 5]);
    dot(169, 110, 35, chocolate);
    dot(169, 110, 30, milk);
    dot(169, 110, 23, roof);
    heart(169, 109, 1, honey);
    for (let x of [83, 256]) {
      box(x - 32, 204, 64, 78, 27, milk);
      box(x - 26, 209, 52, 68, 22, chocolate);
      box(x - 21, 215, 42, 57, 18, '#ffdc72');
      box(x - 18, 221, 36, 45, 17, '#fff5b0');
      box(x - 3, 212, 6, 62, 3, chocolate);
      box(x - 23, 239, 46, 6, 3, chocolate);
      box(x - 39, 275, 78, 12, 6, milk);
      for (let i = 0; i < 5; i++) dot(x - 26 + i * 13, 275 - (i % 2) * 4, 7, i % 2 ? jam : mint);
    }
    box(125, 212, 90, 160, 43, milk);
    box(132, 219, 76, 151, 38, chocolate);
    box(141, 228, 58, 140, 28, '#583445');
    heart(170, 253, 0.76, roof);
    for (let i = 0; i < 8; i++) box(39 + i * 33, 184, 33, 24, 12, i % 2 ? milk : roof);
  });
}

export function mill() {
  return print(300, 300, 2.38, ({ g, dot, box, gem }) => {
    dot(150, 150, 143, chocolate);
    dot(150, 150, 129, '#d7894e');
    dot(150, 150, 116, '#7c3d3d');
    g.translate(150, 150);
    for (let i = 0; i < 12; i++) {
      g.rotate(Math.PI / 6);
      box(-8, 0, 16, 139, 6, '#f8bc6e');
      box(-23, 119, 46, 21, 5, '#ffdb90');
    }
    gem(0, 0, 35, jam);
    gem(0, 0, 16, honey);
  });
}
export function garland() {
  return print(660, 114, 1.38, ({ path, dot }) => {
    path('M6 9 Q330 127 654 9', chocolate, 4);
    for (let i = 0; i < 17; i++) {
      const t = (i + 1) / 18,
        x = 6 + 648 * t,
        y = 9 + 236 * t * (1 - t);
      path('M' + (x - 15) + ' ' + (y - 3) + ' l30 0 -15 39Z', candy[i % 5]);
      dot(x, y + 8, 4, milk);
    }
  });
}
// A separate foreground layer lets the child's card sit between the bear and her paws.
export function bearPaw(col) {
  return print(88, 56, 0.29, ({ dot }) => {
    dot(43, 28, 40, col, 25);
    dot(59, 28, 19, '#ffcb9c', 16);
  });
}
export function love() {
  return print(80, 80, 0.53, ({ heart }) => heart(40, 36, 1.85, jam));
}

// A distant valley in three layers of lighter paper.
export function valley() {
  return print(1080, 450, 10.5, ({ g, box, dot, path }) => {
    const sky = g.createLinearGradient(0, 130, 0, 440);
    sky.addColorStop(0, '#88cedf');
    sky.addColorStop(0.55, '#ffefd2');
    sky.addColorStop(1, '#ffd3b0');
    box(0, 0, 1080, 450, 0, sky);
    for (const x of [210, 405, 684, 890]) {
      const y = 243 + Math.sin(x) * 32;
      for (let i = 0; i < 5; i++) dot(x + i * 18, y, 23, milk, 12 + 18 * Math.sin(i * 0.8));
    }
    for (let i = 0; i < 15; i++) {
      const x = i * 79,
        y = 344 + 45 * Math.sin(i * 1.35);
      box(x - 48, y - 70, 106, 300, 53, i % 2 ? '#d6a8c9' : '#c6afdb');
      path(
        'M' + (x - 40) + ' ' + (y - 35) + ' q44 -62 89 0 l-6 15 q-9 13 -19 0 q-6 29 -21 5 q-11 20 -24 0 q-14 8 -19 -20',
        milk
      );
    }
    for (let i = 0; i < 12; i++) dot(i * 104, 444 + Math.sin(i * 2) * 16, 102, i % 2 ? '#8fcec1' : '#a7d6a6', 82);
  });
}

export function missing(coats) {
  return print(300, 170, 1.31, ({ dot }) => {
    dot(149, 66, 139, '#fffaf3', 54);
    for (let i = 0; i < 5; i++) dot(57 + i * 46, 64, 47, '#fffaf3', 55);
    dot(140, 132, 11, '#fffaf3');
    dot(126, 154, 6, '#fffaf3');
    coats.forEach((c, i) => {
      const x = 67 + 83 * i;
      for (const s of [-1, 1]) dot(x + s * 24, 42, 12, c);
      dot(x, 65, 33, c, 30);
      dot(x, 77, 14, milk, 11);
      for (const s of [-1, 1]) dot(x + s * 13, 61, 4, chocolate);
      dot(x, 72, 5, chocolate, 4);
    });
  });
}

/** a cub's little pail for picking, in its own colour, a heart on it */
export function pail(col) {
  return print(120, 130, 0.5, ({ dot, path, heart }) => {
    path('M22 50 Q60 -22 98 50', chocolate, 6);
    path('M14 48 L106 48 L92 122 Q60 130 28 122 Z', col);
    dot(60, 48, 46, '#fff0cc', 9);
    dot(60, 49, 38, '#b24d54', 6);
    heart(60, 88, 0.7, '#fff0cc');
  });
}
/** the bears' honey pot, its lid beside the honey running over */
export function honeyPot() {
  return print(140, 160, 0.78, ({ dot, path }) => {
    dot(70, 100, 58, '#c9864f', 54);
    dot(70, 96, 54, '#e2a35f', 50);
    dot(70, 48, 44, '#fff0cc', 11);
    path('M28 46 Q70 30 112 46 Q114 62 104 66 Q98 92 88 68 Q74 60 64 72 Q52 100 44 66 Q28 62 28 46 Z', honey);
    path('M84 44 L112 4', chocolate, 8);
  });
}
/** the floss picker's ladder, two candy-striped rails (leaned against a tree) */
export function ladder() {
  return print(110, 330, 2.3, ({ path }) => {
    for (const y of [54, 100, 146, 192, 238, 284]) path('M24 ' + y + ' L86 ' + y, '#c9864f', 11);
    for (const x of [20, 90]) {
      path('M' + x + ' 14 L' + x + ' 322', chocolate, 15);
      path('M' + x + ' 14 L' + x + ' 322', '#f2c57c', 10);
    }
  });
}
/** a sack of sugar for the candy floss, a pink heart on it, its neck tied up */
export function sugarSack(size = 0.55) {
  return print(130, 150, size, ({ dot, path, heart }) => {
    path('M44 40 Q34 14 50 8 Q65 18 80 8 Q96 14 86 40 Z', '#fffaf0');
    path('M42 40 Q8 62 12 112 Q14 144 65 145 Q116 144 118 112 Q122 62 88 40 Z', '#fffaf0');
    path('M88 44 Q112 66 108 112 Q106 134 92 142 Q116 140 118 112 Q122 62 88 40 Z', '#ead9c4');
    path('M42 41 L88 41', '#e2525c', 8);
    dot(65, 42, 6, '#e2525c');
    heart(65, 94, 1.05, '#f08fa8');
  });
}
/** the alpacas' trough, a long wafer full of mint leaves */
export function trough() {
  return print(240, 120, 0.5, ({ dot, path }) => {
    for (let i = 0; i < 11; i++) dot(36 + i * 17, 46 - (i % 3) * 7, 17, i % 2 ? '#7fcfa6' : '#a5e0bd', 13);
    path('M12 50 L228 50 L208 104 L32 104 Z', '#f0cc88');
    for (let i = 0; i < 9; i++) path('M' + (36 + i * 21) + ' 58 L' + (42 + i * 19.5) + ' 98', '#d9a75c', 3);
    path('M22 78 L218 78', '#d9a75c', 3);
    path('M10 50 L230 50', '#c98a52', 9);
    path('M46 104 L42 116 M194 104 L198 116', '#c98a52', 9);
  });
}
/** a child's painting in the three colours of the palette, on a sheet with a white edge: 0 the rainbow, 1 the cake, 2 a flower */
export function painting(k) {
  return print(120, 140, 0.5, ({ g, dot, box, path }) => {
    const red = '#e98f8f',
      sun = '#f2d86b',
      blue = '#8fc3e0';
    box(4, 4, 112, 132, 4, '#fbf8f0');
    if (k === 0) {
      [red, sun, blue].forEach((c, i) =>
        path(
          'M' + (22 + i * 11) + ' 98 A' + (38 - i * 11) + ' ' + (44 - i * 11) + ' 0 0 1 ' + (98 - i * 11) + ' 98',
          c,
          9
        )
      );
      path('M16 114 Q60 106 104 115', blue, 5);
    } else if (k === 1) {
      box(24, 78, 72, 34, 4, red);
      box(36, 50, 48, 28, 4, sun);
      path('M60 48 L60 30', blue, 6);
      dot(60, 24, 6, red);
      path('M26 90 Q38 98 48 90 Q60 98 72 90 Q84 98 94 90', '#fbf8f0', 5);
    } else {
      path('M60 118 Q56 92 60 68', blue, 7);
      for (let i = 0; i < 5; i++)
        dot(60 + Math.cos(i * 1.257 - 1.57) * 20, 52 + Math.sin(i * 1.257 - 1.57) * 20, 12, red);
      dot(60, 52, 11, sun);
      path('M60 100 Q78 94 84 82', blue, 6);
    }
  });
}
/** a basket heaped with picked candy floss */
export function flossBasket() {
  return print(190, 170, 0.78, ({ dot, path }) => {
    for (const [x, y, r, c] of [
      [52, 66, 30, '#ffb3bd'],
      [138, 66, 30, '#8cceb2'],
      [94, 48, 38, '#f3a5bf'],
      [72, 78, 28, '#ffd2cd'],
      [118, 80, 28, '#b6e3cf']
    ])
      dot(x, y, r, c);
    path('M22 84 L168 84 L150 158 Q95 168 40 158 Z', '#c9864f');
    for (let i = 0; i < 6; i++) path('M' + (38 + i * 23) + ' 98 l10 0', '#f2c57c', 9);
    for (let i = 0; i < 5; i++) path('M' + (52 + i * 21) + ' 118 l10 0', '#f2c57c', 9);
    for (let i = 0; i < 5; i++) path('M' + (50 + i * 21) + ' 138 l10 0', '#f2c57c', 9);
    path('M20 84 L170 84', chocolate, 9);
  });
}
/** the bears' handcart, heaped with picked candy floss: a biscuit box on two peppermint wheels, its handle to the right */
export function flossCart() {
  return print(300, 210, 1.42, ({ dot, box, path }) => {
    path('M206 128 Q250 122 286 92', chocolate, 13);
    path('M206 128 Q250 122 286 92', '#f2c57c', 7);
    for (const [x, y, r, c] of [
      [54, 88, 34, '#ffb3bd'],
      [182, 88, 34, '#8cceb2'],
      [84, 58, 38, '#f3a5bf'],
      [154, 58, 38, '#ffd2cd'],
      [118, 42, 37, '#ffb3bd'],
      [120, 86, 40, '#f3a5bf'],
      [86, 98, 28, '#b6e3cf'],
      [156, 98, 28, '#ffb3bd']
    ])
      dot(x, y, r, c);
    for (const [x, y] of [
      [74, 50],
      [112, 32],
      [150, 50],
      [44, 80],
      [116, 78],
      [180, 78]
    ])
      path('M' + x + ' ' + y + ' q12 -10 24 0', '#ffffff99', 5);
    path('M18 112 L218 112 L204 170 L32 170 Z', '#c9864f');
    box(12, 104, 212, 16, 7, '#f2c57c');
    for (let i = 0; i < 4; i++) dot(52 + i * 45, 144, 9, candy[i % candy.length]);
    for (const x of [68, 170]) {
      dot(x, 176, 30, '#fff7ec');
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3,
          b = a + 0.5;
        path(
          'M' +
            x +
            ' 176 L' +
            (x + 27 * Math.cos(a)) +
            ' ' +
            (176 + 27 * Math.sin(a)) +
            ' L' +
            (x + 27 * Math.cos(b)) +
            ' ' +
            (176 + 27 * Math.sin(b)) +
            ' Z',
          '#ef5f72'
        );
      }
      dot(x, 176, 7, chocolate);
    }
  });
}

// The lemonade stand in the sweets quarter: a little table under a striped awning, a big jug and glasses on it. High and wide
// enough for the honey bear behind it (lemonade.js): the jug and the glasses stand to the sides of its face.
export function lemonadeStand() {
  return print(360, 344, 2.0, ({ dot, box, path }) => {
    box(38, 110, 14, 224, 6, chocolate);
    box(308, 110, 14, 224, 6, chocolate);
    for (let i = 0; i < 8; i++) path('M' + (12 + i * 42) + ' 20 l42 0 0 54 -42 0Z', i % 2 ? milk : honey);
    for (let i = 0; i < 8; i++) dot(33 + i * 42, 76, 21, i % 2 ? milk : honey, 14);
    path('M10 20 L350 20', chocolate, 8);
    box(22, 240, 316, 26, 10, '#c9864f');
    box(26, 266, 308, 60, 8, '#f2c57c');
    for (let i = 0; i < 5; i++) dot(72 + i * 54, 296, 11, i % 2 ? '#ffe36e' : '#ffd23f');
    // the jug, left
    box(56, 172, 42, 68, 14, '#fff7c4');
    box(61, 186, 32, 50, 10, '#ffe36e');
    path('M56 184 Q38 198 56 216', '#fff7c4', 7);
    // the glasses, right
    for (const x of [270, 296]) {
      box(x - 11, 208, 22, 32, 5, '#fffbe0');
      box(x - 8, 216, 16, 22, 4, '#ffe36e');
      dot(x + 5, 210, 6, '#ffd23f');
    }
  });
}
/** a glass of lemonade with a slice on its rim, to drink from */
export function lemonadeGlass() {
  return print(70, 90, 0.3, ({ dot, box, path }) => {
    path('M12 18 L58 18 L52 84 L18 84 Z', '#fffbe0');
    path('M16 34 L54 34 L49 79 L21 79 Z', '#ffe36e');
    dot(54, 18, 13, '#ffd23f');
    dot(54, 18, 8, '#fff3a8');
    path('M30 44 L28 12', jam, 5);
  });
}
