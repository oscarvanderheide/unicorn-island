// Sketches for a game on the beach (docs/islands/strand-game-plan.md): three close-up scenes at a phone's size (750 x 313), halfway
// through playing, and under each a strip of what else can come out of it. Figures are the game's own drawings where it has them.
import { cutout, paperCanvas } from '/game/figures.js';
import { E, C, S, U, P, piece, ink, line } from '/game/cut.js';
import { head, SKIN, eyeAt, arm } from '/game/people2.js';
import { MERMAIDS } from '/game/mermaidcards.js';
import { CARDS3 } from '/game/cards3.js';
import { ANIMALS2 } from '/game/animals2.js';
import { KAPITEIN } from '/game/captain.js';

const grain = paperCanvas(256, 7, 400),
  big = paperCanvas(512, 3, 1200, 1.2),
  TAU = Math.PI * 2,
  PI = Math.PI;

/** a drawing with its bottom middle (or `mid`: its middle) at (x, y), k px to a unit */
function put(g, D, x, y, k, { flip = 1, rot = 0, mid = false, shade = 1 } = {}) {
  const c = cutout(D.w, D.h, q => D.draw(q, D.f || 0), grain, 3, D.border ?? 5);
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(flip * k, k);
  if (shade) {
    g.shadowColor = 'rgba(40,30,50,.35)';
    g.shadowBlur = 9;
    g.shadowOffsetX = 4;
    g.shadowOffsetY = 6;
  }
  g.drawImage(c, -D.w / 2, mid ? -D.h / 2 : -D.h, D.w, D.h);
  g.restore();
}
const flat = (g, col, build, sh = 6) => {
  g.save();
  g.shadowColor = 'rgba(40,30,50,.3)';
  g.shadowBlur = sh;
  g.shadowOffsetY = sh / 2;
  g.fillStyle = col;
  g.beginPath();
  build(g);
  g.fill();
  g.restore();
};
const wave = (x0, x1, y, a, n, bottom, ph = 0) => g => {
  g.moveTo(x0, bottom);
  for (let i = 0; i <= 80; i++) g.lineTo(x0 + ((x1 - x0) * i) / 80, y + Math.sin((i / 80) * n * TAU + ph) * a);
  g.lineTo(x1, bottom);
  g.closePath();
};
/** the finger: a pale ring where it is, and dots for the way it came */
function finger(g, x, y, from) {
  g.save();
  if (from) {
    g.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 7; i++) {
      const t = i / 7, u = 1 - t, [a, b] = from;
      g.beginPath();
      g.arc(u * u * a[0] + 2 * u * t * b[0] + t * t * x, u * u * a[1] + 2 * u * t * b[1] + t * t * y, 2.8, 0, TAU);
      g.fill();
    }
  }
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, y, 21, 0, TAU);
  g.fill();
  g.stroke();
  g.restore();
}
/** a lock of hair (or an arm of sand): a smooth ribbon through pts, w0 thick at its root, w1 at its end */
function ribbon(pts, w0, w1, n = Math.max(26, pts.length * 3)) {
  const at = t => {
    const q = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i,
      p = j => pts[Math.max(0, Math.min(pts.length - 1, j))],
      [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    return [0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
  };
  const r = t => w0 + (w1 - w0) * t;
  return U(...[...Array(n)].map((_, i) => C(...at(i / n), ...at((i + 1) / n), r(i / n), r((i + 1) / n))));
}
/** a corkscrew of hair hanging from (x, y) */
const curl = (x, y, len, amp = 13, turns = 3, dx = 0) =>
  [...Array(turns * 8 + 1)].map((_, i) => [x + (dx * i) / (turns * 8) + Math.sin((i / 8) * TAU) * amp * Math.min(1, i / 4), y + (len * i) / (turns * 8) + Math.sin((i / 4) * TAU) * 3]);
const starPts = (x, y, r, rot = 0) =>
  [...Array(10)].map((_, i) => { const a = -PI / 2 + rot + (i * PI) / 5, u = i % 2 ? r * 0.52 : r; return [x + Math.cos(a) * u, y + Math.sin(a) * u]; });
const starfish = (g, x, y, r, col = '#F4C06A', rot = 0) => {
  piece(g, col, S(starPts(x, y, r * 1.35, rot).flatMap(p => [p])), 0.5);
  for (let i = 0; i < 5; i++) ink(g, 'rgba(255,255,255,.55)', E(x + Math.cos(-PI / 2 + rot + (i * TAU) / 5) * r * 0.45, y + Math.sin(-PI / 2 + rot + (i * TAU) / 5) * r * 0.45, r * 0.09, r * 0.09));
};
const fan = (g, x, y, r, rot = 0, col = '#F7C9C0', dark = '#E09C96') => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  piece(g, col, S([[-r * 0.25, r * 0.7], [-r * 1.1, r * 0.1], [-r * 0.95, -r * 0.7], [0, -r * 1.1], [r * 0.95, -r * 0.7], [r * 1.1, r * 0.1], [r * 0.25, r * 0.7]]), 0.5);
  for (const a of [-0.5, 0, 0.5]) line(g, dark, r * 0.1, [[a * r * 0.3, r * 0.45], [a * r * 1.2, -r * 0.6]]);
  g.restore();
};
const arrow = (g, x, y) => {
  g.save();
  g.strokeStyle = '#a08a6a';
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.moveTo(x + 3, y - 6); g.lineTo(x + 9, y); g.lineTo(x + 3, y + 6);
  g.stroke();
  g.restore();
};
const STRIP = 124;
function strip(g, items) {
  g.fillStyle = '#efe4cf';
  g.fillRect(0, 313, 750, STRIP);
  items.forEach((f, i) => f((750 / items.length) * (i + 0.5), 313 + STRIP - 10));
}

/* ---------- 1. the mermaid's hairdresser ---------- */
const HAIR = '#E2805A', HAIR2 = '#C96A47', HAIR3 = '#EE9C78', WEED = '#6FA38A';
/** her head and shoulders, her hair as `style` says; her face's middle at (250, 210) */
const maid = style => ({
  w: 500, h: 370,
  draw(g) {
    const X = 250, Y = 210, sk = SKIN.rose,
      lock = (pts, c = HAIR, a = 11, b = 4) => piece(g, c, ribbon(pts, a, b), 0.6),
      ray = (deg, r, bend = 0) => { const a = (deg * PI) / 180, p = q => [X + Math.cos(a + (bend * q) / r) * q, Y + Math.sin(a + (bend * q) / r) * q]; return [p(26), p(26 + (r - 26) * 0.5), p(r)]; };
    // behind her head
    if (style === 'mid') {
      for (const [x, l, c] of [[206, 128, HAIR2], [190, 118, HAIR], [172, 100, HAIR3]]) lock(curl(x, 214, l, 12, 3, -14), c, 10, 6);
      for (const [d, r, b, c] of [[-28, 150, -0.5, HAIR2], [-42, 172, -0.4, HAIR], [-56, 180, -0.35, HAIR3], [-70, 176, -0.3, HAIR2], [-84, 160, -0.25, HAIR], [-14, 120, -0.6, HAIR]]) lock(ray(d, r, b), c, 15, 4);
    }
    if (style === 'puff') for (let i = 0; i < 25; i++) lock(ray(-202 + i * 9.3, i % 2 ? 128 : 112), [HAIR2, HAIR, HAIR3][i % 3], 13, 7);
    if (style === 'tower') piece(g, HAIR2, U(E(X, Y - 34, 46, 34), E(X, Y - 8, 45, 36)));
    if (style === 'curls') for (const [dx, l, c] of [[-46, 110, HAIR2], [46, 110, HAIR2], [-62, 92, HAIR], [62, 92, HAIR], [-34, 126, WEED], [34, 126, WEED]]) lock(curl(X + dx, Y - 12, l, 11, 3, dx * 0.2), c, 11, 7);
    // shoulders and her top
    piece(g, sk[0], S([[X - 14, Y + 30], [X + 14, Y + 30], [X + 18, Y + 52], [X + 58, Y + 66], [X + 66, Y + 170], [X - 66, Y + 170], [X - 58, Y + 66], [X - 18, Y + 52]]));
    piece(g, '#F08FA8', S([[X - 46, Y + 62], [X - 28, Y + 60], [X, Y + 88], [X + 28, Y + 60], [X + 46, Y + 62], [X + 52, Y + 110], [X + 54, Y + 180], [X - 54, Y + 180], [X - 52, Y + 110]]), 0.6);
    const how = { mid: ['glad', 'laugh', 0.03], puff: ['wide', 'oh', 0], tower: ['open', 'smile', 0], curls: ['glad', 'smile', -0.06] }[style];
    head(g, X - 4, Y, how[2], {
      skin: sk, r: 46, eyes: how[0], mouth: how[1],
      top: (_, q) => {
        piece(g, HAIR, S([[-q - 4, 10], [-q - 2, -22], [-16, -q - 8], [16, -q - 7], [q + 2, -20], [q + 5, 6], [q - 6, -8], [22, -24], [4, -26], [-14, -20], [-26, 6]]));
      }
    });
    if (style === 'tower') {
      for (const [y, r, c] of [[-46, 44, HAIR], [-72, 37, HAIR3], [-96, 30, HAIR], [-118, 23, HAIR3], [-137, 16, HAIR], [-152, 10, HAIR3]]) piece(g, c, E(X + (c === HAIR ? -3 : 3), Y + y, r, 16, c === HAIR ? -0.12 : 0.12), 0.7);
      starfish(g, X + 1, Y - 172, 14);
      fan(g, X - 28, Y - 50, 11, -0.3);
      fan(g, X + 27, Y - 74, 9, 0.4, '#CBE6EA', '#8CB8C8');
    }
    if (style === 'curls') { starfish(g, X - 32, Y - 38, 14); fan(g, X + 32, Y - 38, 12, 0.4); }
    if (style === 'mid') starfish(g, X - 34, Y - 34, 14);
  }
});
/** the octopus who lives in the second mermaid's shell horn, its chin at (110, 90); arms: end point and bend */
const octopus = arms => ({
  w: 260, h: 240,
  draw(g) {
    g.save();
    g.translate(150, 110);
    for (const pts of arms) piece(g, '#D9655A', ribbon(pts, 10, 5), 0.6);
    piece(g, '#EE7F6E', U(E(0, -30, 32, 30), E(0, -8, 26, 14)));
    ink(g, '#F7A898', E(-10, -46, 8, 6));
    eyeAt(g, -4, -22, 6, 'open');
    eyeAt(g, 16, -22, 6, 'open');
    ink(g, 'rgba(255,220,210,.55)', U(E(-13, -11, 5.5, 4), E(25, -11, 5.5, 4)));
    line(g, '#8A3D4C', 2.6, [[1, -12], [6, -9], [11, -12]]);
    g.restore();
  }
});
const rock = (g, pts, c) => flat(g, c, P(pts), 7);
const KOHEAD = {
  w: 300, h: 262,
  draw(g) {
    g.save();
    g.translate(28, 6);
    KAPITEIN.draw(g, 2);
    for (const [x, dx, l, c] of [[86, -26, 66, '#DCD2C0'], [160, 26, 66, '#DCD2C0'], [104, -12, 78, '#F4ECDC'], [142, 12, 78, '#F4ECDC'], [123, 0, 84, '#EADFCB']]) piece(g, c, ribbon(curl(x, 150, l, 9, 3, dx), 10, 7), 0.6);
    starfish(g, 100, 158, 11);
    fan(g, 146, 160, 10, 0.2);
    g.restore();
  }
};

/* ---------- 2. sand on the sleeper ---------- */
const SAND = ['#CFAE6B', '#DFC384', '#EFDBA6'],
  LADY = CARDS3.zonnebader, frame = n => LADY.does.indexOf(n);
/** the sunbather with sand behind and before her; her own drawing begins at (90, 130) */
const lady = (name, back, front) => ({
  w: 540, h: 300,
  draw(g) {
    g.save();
    g.translate(90, 130);
    back?.(g);
    LADY.draw(g, frame(name));
    front?.(g);
    g.restore();
  }
});
/** a claw of sand, its wrist at (x, y), opening along rot */
const claw = (g, x, y, k, rot) => {
  g.save();
  g.translate(x, y); g.rotate(rot); g.scale(k, k);
  piece(g, SAND[0], S([[-16, 6], [-32, -24], [-30, -56], [-12, -80], [-9, -52], [-2, -32], [10, -50], [22, -76], [36, -46], [32, -18], [16, 6]]), 1);
  piece(g, SAND[1], S([[-10, 0], [-23, -24], [-22, -48], [-15, -58], [-14, -36], [0, -18], [16, -36], [23, -56], [28, -40], [24, -18], [10, 0]]), 0.6);
  g.restore();
};
const armOf = (g, pts, a = 14, b = 11) => { piece(g, SAND[0], ribbon(pts, a, b), 1); piece(g, SAND[1], ribbon(pts, a - 5, b - 5), 0.4); };
const crabBack = (half = 1) => g => {
  for (const [x, dx] of [[92, -44], [116, -40], [222, 42], [244, 48]]) armOf(g, [[x, 112], [x + dx * 0.7, 92], [x + dx, 128]], 9, 6);
  armOf(g, [[120, 84], [84, 58], [84, 22]]);
  claw(g, 84, 24, 0.95, -0.15);
  if (half) { armOf(g, [[208, 76], [238, 48], [236, 8]]); claw(g, 236, 10, 0.95, 0.2); }
  else { armOf(g, [[206, 80], [232, 56], [244, 22]], 14, 15); piece(g, SAND[1], E(246, 14, 15, 14), 0.8); }
};
const studs = g => {
  for (const [x, y, r, a] of [[122, 82, 11, -0.3], [160, 64, 12, 0], [198, 80, 11, 0.3]]) fan(g, x, y, r, a);
  for (const [x, y] of [[140, 100], [180, 102]]) fan(g, x, y, 8, 0, '#CBE6EA', '#8CB8C8');
};

/* ---------- 3. shadows from the lighthouse ---------- */
const BUCKET = { w: 90, h: 96, draw(g) { piece(g, '#D9534F', P([[16, 28], [74, 28], [66, 86], [24, 86]])); piece(g, '#F2C65C', C(16, 28, 74, 28, 6), 0.5); starfish(g, 45, 58, 12); } };
const RAZOR = { w: 40, h: 96, draw(g) { piece(g, '#B9A2E4', S([[10, 8], [30, 8], [33, 48], [28, 88], [12, 88], [7, 48]])); line(g, '#9880CB', 2.4, [[20, 18], [20, 78]]); } };
const BALL = { w: 100, h: 100, draw(g) { piece(g, '#FCF8F1', E(50, 50, 40, 40)); piece(g, '#F4A6C4', S([[50, 10], [66, 30], [62, 60], [50, 90], [38, 60], [34, 30]]), 0.3); } };
const FAN = { w: 100, h: 100, draw(g) {
  piece(g, '#F7C9C0', P([[42, 90], [40, 78], [8, 40], [12, 26], [24, 20], [34, 10], [50, 8], [66, 10], [76, 20], [88, 26], [92, 40], [60, 78], [58, 90]]));
  for (const a of [-1, 0, 1]) line(g, '#E09C96', 3, [[50 + a * 5, 74], [50 + a * 24, 26]]);
} };
const STAR = { w: 100, h: 100, draw(g) { starfish(g, 50, 52, 30); } };
const krab = { ...ANIMALS2.krab, f: 0 };
/** the dark shape of drawings: [drawing, x, y, k, {rot, flip}]..., thrown on the canvas inside `clip` */
function shadow(g, clip, items, eyeAtXY) {
  const c = document.createElement('canvas');
  c.width = 1500; c.height = (313 + STRIP) * 2;
  const q = c.getContext('2d');
  q.scale(2, 2);
  for (const [D, x, y, k, o] of items) put(q, { ...D, border: 1 }, x, y, k, { ...o, mid: true, shade: 0 });
  if (eyeAtXY) { q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(...eyeAtXY, 0, TAU); q.fill(); }
  q.globalCompositeOperation = 'source-in';
  q.fillStyle = '#5B4A78';
  q.fillRect(0, 0, 750, 313 + STRIP);
  g.save();
  g.beginPath(); clip(g); g.clip();
  g.globalAlpha = 0.88;
  g.drawImage(c, 0, 0, 750, 313 + STRIP);
  g.restore();
}
const glow = (g, x, y, r, c) => { g.save(); const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
const SAIL = S([[440, 14], [560, 24], [706, 10], [700, 110], [716, 206], [580, 194], [428, 208], [448, 110]]);
const miniSail = (g, x, y, items, eye) => {
  const s = S([[x - 62, y - 104], [x, y - 100], [x + 62, y - 104], [x + 58, y - 52], [x + 64, y - 4], [x, y - 9], [x - 64, y - 4], [x - 58, y - 52]]);
  flat(g, '#FBEFC6', s, 6);
  shadow(g, s, items, eye);
};

export const PICS = {
  hair(g) {
    g.fillStyle = '#C6E6EC'; g.fillRect(0, 0, 750, 313);
    for (const [x, y, k] of [[96, 52, 1], [668, 44, 0.8]]) flat(g, '#FCF8F1', U(E(x, y, 40 * k, 14 * k), E(x - 16 * k, y - 10 * k, 18 * k, 14 * k), E(x + 12 * k, y - 13 * k, 22 * k, 17 * k)), 5);
    flat(g, '#8CC6CF', wave(-10, 760, 168, 4, 6, 330), 5);
    flat(g, '#74B5C2', wave(-10, 760, 206, 5, 5, 330, 1), 5);
    flat(g, '#5FA3B4', wave(-10, 760, 250, 6, 4, 330, 2), 5);
    rock(g, [[-10, 330], [-10, 236], [40, 222], [128, 228], [186, 248], [214, 330]], '#A79FB4');
    rock(g, [[-10, 330], [-10, 268], [70, 256], [170, 276], [200, 330]], '#8F87A0');
    rock(g, [[760, 330], [760, 232], [690, 222], [586, 234], [540, 262], [524, 330]], '#A79FB4');
    rock(g, [[760, 330], [760, 272], [660, 262], [570, 282], [548, 330]], '#8F87A0');
    put(g, maid('mid'), 375, 352, 0.98);
    // the octopus winds a lock round each arm, and pulls them out as curls
    put(g, octopus([[[22, 0], [58, -4], [88, 8], [84, 28], [66, 26]], [[18, 8], [38, 34], [66, 48], [90, 60], [78, 76]], [[-20, 4], [-48, 14], [-60, 40]], [[-10, 8], [-24, 34], [-14, 56]], [[6, 10], [10, 36], [26, 58]]]), 190, 284, 1);
    // the puffer fish blows
    put(g, { ...MERMAIDS.kogelvis, f: 3 }, 610, 206, 0.98, { flip: -1, rot: 0.62, mid: true });
    for (const [x, y, dx, dy] of [[556, 146, -26, -30], [538, 166, -34, -22], [574, 132, -16, -34]]) flat(g, 'rgba(255,255,255,.85)', C(x, y, x + dx, y + dy, 2.6, 1), 2);
    finger(g, 622, 214, [[700, 292], [690, 236]]);
    // on the rocks: what goes into it
    put(g, { w: 60, h: 60, draw: q => starfish(q, 30, 32, 18, '#E98F8F', 0.3) }, 46, 296, 0.9);
    put(g, { w: 60, h: 60, draw: q => fan(q, 30, 32, 19) }, 92, 304, 0.9);
    put(g, { w: 90, h: 110, draw: q => { for (const [x, b] of [[28, -10], [44, 8], [60, 14]]) piece(q, x === 44 ? '#86BD8C' : WEED, ribbon([[x, 100], [x + b, 66], [x - b, 36], [x + b * 0.6, 12]], 6, 3), 0.5); } }, 712, 304, 0.7);
    strip(g, [
      (x, y) => put(g, maid('tower'), x, y + 34, 0.4),
      (x, y) => put(g, maid('puff'), x, y + 34, 0.46),
      (x, y) => put(g, maid('curls'), x, y + 36, 0.5),
      (x, y) => put(g, KOHEAD, x, y + 4, 0.43)
    ]);
  },
  sand(g) {
    g.fillStyle = '#8CC6CF'; g.fillRect(0, 0, 750, 313);
    flat(g, '#A9D8DC', wave(-10, 760, 22, 3, 6, 330), 4);
    flat(g, '#D9EEEA', wave(-10, 760, 46, 5, 4, 330, 1), 4);
    flat(g, '#F3E3BC', wave(-10, 760, 60, 5, 3, 330, 1.4), 5);
    flat(g, '#EED9A8', wave(-10, 760, 236, 5, 1.6, 330, 2), 3);
    put(g, lady('in3', crabBack(0), studs), 386, 312, 1.12);
    finger(g, 462, 132, [[418, 236], [470, 204]]);
    put(g, { w: 60, h: 60, draw: q => starfish(q, 30, 32, 18, '#E98F8F', 0.3) }, 62, 206, 0.9);
    put(g, { w: 60, h: 60, draw: q => fan(q, 30, 32, 19) }, 42, 262, 0.95);
    put(g, { w: 60, h: 60, draw: q => fan(q, 30, 32, 17, 0.3, '#CBE6EA', '#8CB8C8') }, 92, 284, 0.95);
    strip(g, [
      (x, y) => put(g, lady('kriebel2', g2 => { armOf(g2, [[86, 110], [48, 104], [22, 84]], 20, 12); piece(g2, SAND[1], S([[26, 92], [4, 64], [-34, 52], [-26, 78], [-40, 104], [-6, 104]]), 0.8); }, g2 => { for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) fan(g2, 98 + r * 14 + i * 28, 112 - r * 20, 9, 0, r % 2 ? '#CBE6EA' : '#F7C9C0', r % 2 ? '#8CB8C8' : '#E09C96'); }), x, y + 10, 0.47),
      (x, y) => put(g, lady('in3', g2 => { for (const [px, py, q, a] of [[92, 74, 15, -0.7], [120, 46, 19, -0.45], [156, 26, 22, -0.1], [194, 30, 19, 0.3], [222, 56, 15, 0.6]]) fan(g2, px, py, q, a, '#9ED9CF', '#58A99F'); armOf(g2, [[96, 112], [40, 96], [-4, 96], [-36, 66]], 22, 6); }), x, y + 10, 0.47),
      (x, y) => put(g, lady('omhoog', g2 => { armOf(g2, [[176, 96], [150, 60], [154, 22]], 12, 12); armOf(g2, [[270, 96], [300, 58], [296, 20]], 12, 12); for (const [px, dx] of [[70, -40], [98, -36], [262, 46], [280, 54]]) armOf(g2, [[px, 128], [px + dx * 0.6, 108], [px + dx, 146]], 9, 6); }, g2 => { claw(g2, 156, 20, 0.95, -0.15); claw(g2, 296, 18, 0.95, 0.15); fan(g2, 110, 124, 9); fan(g2, 150, 128, 9, 0, '#CBE6EA', '#8CB8C8'); }), x, y + 8, 0.47)
    ]);
  },
  shadow(g) {
    g.fillStyle = '#33456E'; g.fillRect(0, 0, 750, 313);
    for (const [x, y] of [[40, 30], [150, 58], [262, 24], [350, 66], [732, 60], [396, 26]]) flat(g, '#F7E7B0', P(starPts(x, y, 5)), 2);
    flat(g, '#2C5A78', wave(-10, 760, 196, 4, 6, 330), 5);
    flat(g, '#27506C', wave(-10, 760, 222, 4, 5, 330, 1), 5);
    // Captain Ko's ship on the sand
    flat(g, '#8E7F6C', wave(-10, 760, 286, 5, 1.4, 330, 1), 5);
    flat(g, '#7A5A3E', C(572, 0, 572, 250, 7), 5);
    flat(g, '#7A5A3E', C(436, 12, 712, 8, 5), 5);
    flat(g, '#B9AE98', SAIL, 9);
    flat(g, '#8D6A48', S([[404, 226], [560, 238], [736, 214], [742, 236], [700, 292], [460, 296], [414, 262]]), 9);
    flat(g, '#6E4A2C', S([[404, 222], [560, 234], [738, 210], [740, 226], [560, 250], [406, 238]]), 5);
    // the lamp's light: what is held in it stands on the sail
    g.save();
    g.globalCompositeOperation = 'screen';
    g.fillStyle = 'rgba(190,150,60,.42)';
    g.beginPath(); P([[104, 176], [470, 2], [690, 0], [712, 214], [450, 214], [104, 216]])(g); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.beginPath(); SAIL(g); g.clip();
    g.fillStyle = '#FDF0C0'; g.beginPath(); E(574, 108, 132, 112)(g); g.fill();
    g.restore();
    shadow(g, SAIL, [[krab, 574, 112, 1.16]]);
    put(g, { ...KAPITEIN, f: 4 }, 700, 252, 0.29);
    // the gallery up on the lighthouse, and the lamp
    flat(g, '#D9534F', P([[-10, 330], [-10, 268], [396, 268], [420, 330]]), 9);
    flat(g, '#FCF8F1', P([[-10, 270], [-10, 256], [400, 256], [408, 270]]), 6);
    flat(g, '#4B5A7C', P([[36, 258], [48, 232], [104, 232], [116, 258]]), 6);
    flat(g, '#FFE38A', E(80, 196, 40, 40), 7);
    flat(g, '#FFF3C4', E(80, 196, 25, 25), 2);
    flat(g, '#4B5A7C', S([[40, 166], [80, 138], [120, 166], [118, 172], [42, 172]]), 6);
    glow(g, 80, 196, 130, 'rgba(255,225,130,.55)');
    put(g, krab, 262, 184, 0.44, { mid: true });
    finger(g, 266, 190, [[196, 246], [204, 206]]);
    put(g, BUCKET, 176, 262, 0.55);
    put(g, RAZOR, 214, 262, 0.5);
    put(g, RAZOR, 236, 262, 0.5);
    put(g, STAR, 278, 266, 0.5);
    put(g, FAN, 322, 264, 0.48);
    put(g, BALL, 366, 262, 0.46);
    strip(g, [
      (x, y) => { put(g, krab, x - 82, y - 26, 0.24); arrow(g, x - 46, y - 48); miniSail(g, x + 36, y, [[krab, x + 36, y - 50, 0.72]]); },
      (x, y) => { put(g, BALL, x - 84, y - 6, 0.42); put(g, RAZOR, x - 96, y - 52, 0.4); put(g, RAZOR, x - 74, y - 52, 0.4); arrow(g, x - 46, y - 48); miniSail(g, x + 36, y, [[BALL, x + 36, y - 34, 0.62], [RAZOR, x + 24, y - 72, 0.5, { rot: -0.2 }], [RAZOR, x + 48, y - 72, 0.5, { rot: 0.2 }]], [x + 45, y - 40, 3.4]); },
      (x, y) => { put(g, BALL, x - 84, y - 6, 0.42); put(g, FAN, x - 84, y - 54, 0.42); arrow(g, x - 46, y - 48); miniSail(g, x + 36, y, [[BALL, x + 48, y - 52, 0.72], [FAN, x + 3, y - 52, 0.52, { rot: -PI / 2 }]], [x + 60, y - 60, 3.6]); }
    ]);
  }
};
export function draw(name) {
  const c = document.createElement('canvas'), h = 313 + STRIP;
  c.width = 1500; c.height = h * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  PICS[name](g);
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.7;
  g.fillStyle = g.createPattern(big, 'repeat'); g.fillRect(0, 0, 750, h);
  return c;
}
