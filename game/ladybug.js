import { piece, ink, C, E } from './cut.js';

// Each beetle stays on its own lawn. A tap opens the wing cases for a longer hop.
const beetle = {
  w: 120,
  h: 90,
  size: 0.31,
  frames: 3,
  thing: true,
  draw(g, frame) {
    const fly = frame > 0;
    for (const x of [38, 56, 74]) piece(g, '#432d36', C(x, 63, x + 5, 78, 3));
    piece(g, '#432d36', E(85, 57, 17, 16));
    ink(g, '#fff7da', E(91, 53, 4, 5));
    piece(g, '#432d36', E(53, 58, 32, 18));
    if (fly) piece(g, '#fff2dc', E(50, frame === 1 ? 32 : 49, 39, 9, frame === 1 ? 0.65 : 0.14));
    g.save();
    g.translate(79, 54);
    if (fly) g.rotate(0.61);
    piece(g, '#e44538', E(-28, -5, 32, 22));
    for (const x of [-43, -19]) ink(g, '#382632', E(x, -6, 6, 6));
    ink(g, '#ffb39b', E(-32, -19, 8, 3, -0.2));
    g.restore();
  }
};

export function ladybug(S, i, cx, cz, radius) {
  const f = S.figure('lieveheersbeestje' + i, beetle),
    [x, z] = S.at([cx, cz]);
  let angle = i * 1.7,
    age = 0,
    flight = null,
    speed = 0.18,
    rethink = 0;
  f.x = x + radius * Math.cos(angle);
  f.z = z + radius * Math.sin(angle);
  f.act = () => f.setFrame(flight ? 1 + (Math.floor(age * 24) % 2) : 0);
  f.onTap = () => {
    if (flight || S.playing()) return;
    flight = [f.x, f.z];
    angle += Math.PI * (0.7 + Math.random() * 0.6);
    age = 0;
    S.sfx.tune('G5 A5', 'musicbox', 0.12, 0.2);
  };
  return dt => {
    if (S.where() !== 'bos') return;
    age += dt;
    if (!flight) {
      rethink -= dt;
      if (rethink < 0) {
        speed = Math.random() < 0.25 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.22);
        rethink = 1.2 + Math.random() * 2.5;
      }
      angle += dt * speed;
    }
    const u = Math.min(1, age / 1.35),
      k = u * u * (3 - 2 * u);
    const tx = x + radius * Math.cos(angle),
      tz = z + radius * Math.sin(angle);
    const last = f.x;
    f.x = flight ? flight[0] + (tx - flight[0]) * k : tx;
    f.z = flight ? flight[1] + (tz - flight[1]) * k : tz;
    if (f.x !== last) f.face = f.x > last ? 1 : -1;
    f.floatY = f.y = 0.035 + (flight ? 1.18 * Math.sin(u * Math.PI) : 0.012 * Math.abs(Math.sin(age * 12)));
    if (u === 1) flight = null;
  };
}
